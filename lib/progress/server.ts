/*
 * The progress API behind /api/progress/*: passkey sign-in for a single owner,
 * and set-by-set workout logging, stored in Cloudflare D1.
 *
 * Served by functions/api/progress/[[path]].ts. It lives here so tests can import it:
 * Cloudflare would deploy any file under functions/ as a route.
 *
 * Who may register a passkey:
 *   - nobody, until PASSKEY_SETUP_CODE is set (Pages → Settings → Variables and Secrets);
 *   - with no passkey yet, whoever knows the setup code;
 *   - once one exists, only a signed-in session (to add another device).
 */

import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server"
import { isoBase64URL } from "@simplewebauthn/server/helpers"
import { isDate, parseSet, type LoggedSet, type SessionState } from "./shared"

// ─── D1 ──────────────────────────────────────────────────────────────────────
// The slice of D1 this file uses. @cloudflare/workers-types would clash with the
// DOM types the rest of the app compiles against.

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement
  first<T = Record<string, unknown>>(): Promise<T | null>
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>
  run(): Promise<unknown>
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>
}

export type Env = {
  DB?: D1Database
  PASSKEY_SETUP_CODE?: string
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS passkeys (
    id TEXT PRIMARY KEY,
    public_key TEXT NOT NULL,
    counter INTEGER NOT NULL DEFAULT 0,
    transports TEXT,
    created_at INTEGER NOT NULL,
    last_used_at INTEGER
  )`,
  `CREATE TABLE IF NOT EXISTS challenges (
    id TEXT PRIMARY KEY,
    challenge TEXT NOT NULL,
    kind TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sets (
    date TEXT NOT NULL,
    exercise TEXT NOT NULL,
    set_number INTEGER NOT NULL,
    weight_kg REAL NOT NULL,
    reps INTEGER NOT NULL,
    day TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (date, exercise, set_number)
  )`,
]

/** Tables are created on first use, once per database per isolate — no migration step to forget. */
const ready = new WeakMap<D1Database, Promise<unknown>>()
function ensureSchema(db: D1Database): Promise<unknown> {
  let p = ready.get(db)
  if (!p) {
    p = db.batch(SCHEMA.map((sql) => db.prepare(sql))).catch((err) => {
      ready.delete(db)
      throw err
    })
    ready.set(db, p)
  }
  return p
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const SESSION_COOKIE = "pt_session"
const SESSION_DAYS = 30
const CHALLENGE_MS = 5 * 60 * 1000
/** One fixed account: every passkey belongs to the site owner. */
const USER_ID = new TextEncoder().encode("kowito-training-owner")

const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } })
const fail = (status: number, message: string) => json({ message }, status)

function randomToken(bytes = 32): string {
  return isoBase64URL.fromBuffer(crypto.getRandomValues(new Uint8Array(bytes)))
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
  return isoBase64URL.fromBuffer(new Uint8Array(digest))
}

/** Compares hashes so the time taken doesn't reveal how much of the code matched. */
async function sameSecret(given: unknown, expected: string): Promise<boolean> {
  if (typeof given !== "string" || !given) return false
  const [a, b] = await Promise.all([sha256(given.trim()), sha256(expected)])
  let diff = a.length ^ b.length
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** kowito.com and www.kowito.com share passkeys; previews and localhost get their own. */
function relyingParty(url: URL) {
  const rpID = url.hostname === "www.kowito.com" ? "kowito.com" : url.hostname
  return { rpID, origin: url.origin }
}

function readCookie(request: Request, name: string): string | null {
  for (const part of (request.headers.get("Cookie") ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=")
    if (k === name) return v.join("=") || null
  }
  return null
}

function sessionCookie(url: URL, token: string, maxAge: number): string {
  const secure = url.protocol === "https:" ? "; Secure" : ""
  return `${SESSION_COOKIE}=${token}; Path=/api/progress; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json()
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

// ─── Sessions & challenges ───────────────────────────────────────────────────

async function isSignedIn(db: D1Database, request: Request): Promise<boolean> {
  const token = readCookie(request, SESSION_COOKIE)
  if (!token) return false
  const row = await db
    .prepare("SELECT 1 AS ok FROM sessions WHERE token_hash = ? AND expires_at > ?")
    .bind(await sha256(token), Date.now())
    .first()
  return !!row
}

async function startSession(db: D1Database, url: URL, body: unknown): Promise<Response> {
  const token = randomToken()
  const now = Date.now()
  await db.batch([
    db.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(now),
    db.prepare("INSERT INTO sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)").bind(
      await sha256(token),
      now,
      now + SESSION_DAYS * 86_400_000,
    ),
  ])
  return json(body, 200, { "Set-Cookie": sessionCookie(url, token, SESSION_DAYS * 86_400) })
}

async function saveChallenge(db: D1Database, challenge: string, kind: "register" | "login"): Promise<string> {
  const id = randomToken(18)
  const now = Date.now()
  await db.batch([
    db.prepare("DELETE FROM challenges WHERE expires_at <= ?").bind(now),
    db.prepare("INSERT INTO challenges (id, challenge, kind, expires_at) VALUES (?, ?, ?, ?)").bind(id, challenge, kind, now + CHALLENGE_MS),
  ])
  return id
}

/** Challenges are single-use: reading one deletes it. */
async function takeChallenge(db: D1Database, id: unknown, kind: "register" | "login"): Promise<string | null> {
  if (typeof id !== "string" || !id) return null
  const row = await db
    .prepare("DELETE FROM challenges WHERE id = ? AND kind = ? RETURNING challenge, expires_at")
    .bind(id, kind)
    .first<{ challenge: string; expires_at: number }>()
  return row && row.expires_at > Date.now() ? row.challenge : null
}

type PasskeyRow = { id: string; public_key: string; counter: number; transports: string | null }

async function passkeys(db: D1Database): Promise<PasskeyRow[]> {
  const { results } = await db.prepare("SELECT id, public_key, counter, transports FROM passkeys").all<PasskeyRow>()
  return results
}

const transportsOf = (row: PasskeyRow): string[] | undefined => (row.transports ? JSON.parse(row.transports) : undefined)

// ─── Routes ──────────────────────────────────────────────────────────────────

async function sessionState(db: D1Database, request: Request, env: Env): Promise<SessionState> {
  const [signedIn, any] = await Promise.all([isSignedIn(db, request), db.prepare("SELECT 1 AS ok FROM passkeys LIMIT 1").first()])
  return { signedIn, hasPasskey: !!any, setupOpen: !!env.PASSKEY_SETUP_CODE }
}

/** May this request register a passkey? Returns a reason when it may not. */
async function registrationBlocked(db: D1Database, request: Request, env: Env, setupCode: unknown): Promise<string | null> {
  const state = await sessionState(db, request, env)
  if (state.signedIn) return null
  if (state.hasPasskey) return "Sign in first to add another passkey."
  if (!env.PASSKEY_SETUP_CODE) return "Passkey setup is closed: PASSKEY_SETUP_CODE is not set."
  if (!(await sameSecret(setupCode, env.PASSKEY_SETUP_CODE))) return "That setup code is wrong."
  return null
}

async function registerOptions(db: D1Database, request: Request, env: Env, url: URL): Promise<Response> {
  const body = await readJson(request)
  const blocked = await registrationBlocked(db, request, env, body.setupCode)
  if (blocked) return fail(403, blocked)
  const { rpID } = relyingParty(url)
  const existing = await passkeys(db)
  const options = await generateRegistrationOptions({
    rpName: "kowito.com training log",
    rpID,
    userID: USER_ID,
    userName: "Training log",
    attestationType: "none",
    excludeCredentials: existing.map((p) => ({ id: p.id, transports: transportsOf(p) })),
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  })
  const challengeId = await saveChallenge(db, options.challenge, "register")
  return json({ options, challengeId })
}

async function registerVerify(db: D1Database, request: Request, env: Env, url: URL): Promise<Response> {
  const body = await readJson(request)
  // Checked again here: the options step alone must not be enough to slip in a passkey.
  const blocked = await registrationBlocked(db, request, env, body.setupCode)
  if (blocked) return fail(403, blocked)
  const challenge = await takeChallenge(db, body.challengeId, "register")
  if (!challenge) return fail(400, "The passkey request expired. Try again.")
  const { rpID, origin } = relyingParty(url)
  let verification
  try {
    verification = await verifyRegistrationResponse({
      response: body.response as RegistrationResponseJSON,
      expectedChallenge: challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
    })
  } catch (err) {
    return fail(400, `Passkey rejected: ${(err as Error).message}`)
  }
  if (!verification.verified) return fail(400, "Passkey could not be verified.")
  const { credential } = verification.registrationInfo
  await db
    .prepare("INSERT INTO passkeys (id, public_key, counter, transports, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(
      credential.id,
      isoBase64URL.fromBuffer(credential.publicKey),
      credential.counter,
      credential.transports ? JSON.stringify(credential.transports) : null,
      Date.now(),
    )
    .run()
  return startSession(db, url, { ok: true })
}

async function loginOptions(db: D1Database, url: URL): Promise<Response> {
  const existing = await passkeys(db)
  if (existing.length === 0) return fail(409, "No passkey is registered yet.")
  const options = await generateAuthenticationOptions({
    rpID: relyingParty(url).rpID,
    allowCredentials: existing.map((p) => ({ id: p.id, transports: transportsOf(p) })),
    userVerification: "required",
  })
  const challengeId = await saveChallenge(db, options.challenge, "login")
  return json({ options, challengeId })
}

async function loginVerify(db: D1Database, request: Request, url: URL): Promise<Response> {
  const body = await readJson(request)
  const challenge = await takeChallenge(db, body.challengeId, "login")
  if (!challenge) return fail(400, "The sign-in request expired. Try again.")
  const response = body.response as AuthenticationResponseJSON | undefined
  if (!response || typeof response.id !== "string") return fail(400, "Missing passkey response.")
  const row = await db
    .prepare("SELECT id, public_key, counter, transports FROM passkeys WHERE id = ?")
    .bind(response.id)
    .first<PasskeyRow>()
  if (!row) return fail(401, "That passkey isn't registered here.")
  const { rpID, origin } = relyingParty(url)
  let verification
  try {
    verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: { id: row.id, publicKey: isoBase64URL.toBuffer(row.public_key), counter: row.counter, transports: transportsOf(row) },
      requireUserVerification: true,
    })
  } catch (err) {
    return fail(401, `Sign-in rejected: ${(err as Error).message}`)
  }
  if (!verification.verified) return fail(401, "Sign-in could not be verified.")
  await db
    .prepare("UPDATE passkeys SET counter = ?, last_used_at = ? WHERE id = ?")
    .bind(verification.authenticationInfo.newCounter, Date.now(), row.id)
    .run()
  return startSession(db, url, { ok: true })
}

async function logout(db: D1Database, request: Request, url: URL): Promise<Response> {
  const token = readCookie(request, SESSION_COOKIE)
  if (token) await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run()
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(url, "", 0) })
}

type SetRow = { date: string; exercise: string; set_number: number; weight_kg: number; reps: number; day: LoggedSet["day"] }

async function listSets(db: D1Database): Promise<Response> {
  const { results } = await db
    .prepare("SELECT date, exercise, set_number, weight_kg, reps, day FROM sets ORDER BY date, exercise, set_number")
    .all<SetRow>()
  const sets: LoggedSet[] = results.map((r) => ({
    date: r.date,
    exercise: r.exercise,
    set: r.set_number,
    weight: r.weight_kg,
    reps: r.reps,
    day: r.day,
  }))
  return json({ sets })
}

async function putSet(db: D1Database, request: Request): Promise<Response> {
  const parsed = parseSet(await readJson(request))
  if (typeof parsed === "string") return fail(400, parsed)
  await db
    .prepare(
      `INSERT INTO sets (date, exercise, set_number, weight_kg, reps, day, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (date, exercise, set_number) DO UPDATE SET weight_kg = excluded.weight_kg, reps = excluded.reps, day = excluded.day, updated_at = excluded.updated_at`,
    )
    .bind(parsed.date, parsed.exercise, parsed.set, parsed.weight, parsed.reps, parsed.day, Date.now())
    .run()
  return json({ set: parsed })
}

async function deleteSet(db: D1Database, request: Request): Promise<Response> {
  const { date, exercise, set } = await readJson(request)
  if (!isDate(date) || typeof exercise !== "string" || !Number.isInteger(set)) return fail(400, "date, exercise and set are required")
  await db.prepare("DELETE FROM sets WHERE date = ? AND exercise = ? AND set_number = ?").bind(date, exercise, set).run()
  return json({ ok: true })
}

// ─── Router ──────────────────────────────────────────────────────────────────

export async function handle(request: Request, env: Env, path: string[]): Promise<Response> {
  const db = env.DB
  if (!db) return fail(503, "The progress database isn't connected: bind a D1 database as DB.")
  const url = new URL(request.url)
  const route = `${request.method} ${path.join("/")}`

  // Writes must come from this site's own pages. SameSite=Strict covers the cookie;
  // this also stops other sites from starting a passkey ceremony against the API.
  if (request.method !== "GET" && request.headers.get("Origin") !== url.origin) return fail(403, "Forbidden")

  await ensureSchema(db)

  switch (route) {
    case "GET session":
      return json(await sessionState(db, request, env))
    case "POST register/options":
      return registerOptions(db, request, env, url)
    case "POST register/verify":
      return registerVerify(db, request, env, url)
    case "POST login/options":
      return loginOptions(db, url)
    case "POST login/verify":
      return loginVerify(db, request, url)
    case "POST logout":
      return logout(db, request, url)
  }

  if (["GET sets", "PUT sets", "DELETE sets"].includes(route)) {
    if (!(await isSignedIn(db, request))) return fail(401, "Sign in first.")
    if (request.method === "GET") return listSets(db)
    if (request.method === "PUT") return putSet(db, request)
    return deleteSet(db, request)
  }

  return fail(404, "Not found")
}
