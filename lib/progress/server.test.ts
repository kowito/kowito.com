import { DatabaseSync } from "node:sqlite"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { isoBase64URL, isoCBOR } from "@simplewebauthn/server/helpers"
import { onRequest } from "@/functions/api/progress/[[path]]"
import type { D1Database, D1PreparedStatement, Env } from "./server"

// ─── D1 on node:sqlite ───────────────────────────────────────────────────────

function fakeD1(): D1Database {
  const sqlite = new DatabaseSync(":memory:")
  const statement = (sql: string, params: unknown[] = []): D1PreparedStatement & { exec(): void } => ({
    bind: (...values) => statement(sql, values),
    first: async <T,>() => ((sqlite.prepare(sql).get(...(params as never[])) as T | undefined) ?? null),
    all: async <T,>() => ({ results: sqlite.prepare(sql).all(...(params as never[])) as T[] }),
    run: async () => sqlite.prepare(sql).run(...(params as never[])),
    exec: () => void sqlite.prepare(sql).run(...(params as never[])),
  })
  return {
    prepare: (sql) => statement(sql),
    batch: async (stmts) => {
      sqlite.exec("BEGIN")
      try {
        for (const s of stmts) (s as ReturnType<typeof statement>).exec()
        sqlite.exec("COMMIT")
      } catch (err) {
        sqlite.exec("ROLLBACK")
        throw err
      }
      return []
    },
  }
}

// ─── A software passkey ──────────────────────────────────────────────────────

const ORIGIN = "https://kowito.com"
const enc = new TextEncoder()
const b64u = (bytes: Uint8Array<ArrayBuffer>) => isoBase64URL.fromBuffer(bytes)
const concat = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}
const sha256 = async (bytes: Uint8Array<ArrayBuffer>) => new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))
const u32 = (n: number) => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255])

/** WebCrypto signs ECDSA as raw r‖s; WebAuthn wants DER. */
function derSignature(raw: Uint8Array): Uint8Array<ArrayBuffer> {
  const int = (b: Uint8Array) => {
    let i = 0
    while (i < b.length - 1 && b[i] === 0) i++
    let v = b.slice(i)
    if (v[0] & 0x80) v = concat(new Uint8Array([0]), v)
    return concat(new Uint8Array([0x02, v.length]), v)
  }
  const body = concat(int(raw.slice(0, 32)), int(raw.slice(32)))
  return concat(new Uint8Array([0x30, body.length]), body)
}

async function softPasskey(rpID = "kowito.com") {
  const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])
  const jwk = await crypto.subtle.exportKey("jwk", keys.publicKey)
  const credId = crypto.getRandomValues(new Uint8Array(16))
  const rpHash = await sha256(enc.encode(rpID))
  let counter = 0
  const FLAGS_UP_UV = 0x01 | 0x04

  return {
    id: b64u(credId),
    async register(challenge: string, origin = ORIGIN) {
      const cose = new Map<number, number | Uint8Array>([
        [1, 2],
        [3, -7],
        [-1, 1],
        [-2, isoBase64URL.toBuffer(jwk.x!)],
        [-3, isoBase64URL.toBuffer(jwk.y!)],
      ])
      const authData = concat(
        rpHash,
        new Uint8Array([FLAGS_UP_UV | 0x40]),
        u32(counter),
        new Uint8Array(16),
        new Uint8Array([0, credId.length]),
        credId,
        isoCBOR.encode(cose),
      )
      const attestation = isoCBOR.encode(new Map<string, unknown>([["fmt", "none"], ["attStmt", new Map()], ["authData", authData]]) as never)
      const clientData = enc.encode(JSON.stringify({ type: "webauthn.create", challenge, origin, crossOrigin: false }))
      return {
        id: b64u(credId),
        rawId: b64u(credId),
        type: "public-key",
        response: { clientDataJSON: b64u(clientData), attestationObject: b64u(attestation), transports: ["internal"] },
        clientExtensionResults: {},
      }
    },
    async sign(challenge: string, origin = ORIGIN) {
      counter++
      const authData = concat(rpHash, new Uint8Array([FLAGS_UP_UV]), u32(counter))
      const clientData = enc.encode(JSON.stringify({ type: "webauthn.get", challenge, origin, crossOrigin: false }))
      const raw = new Uint8Array(
        await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, keys.privateKey, concat(authData, await sha256(clientData))),
      )
      return {
        id: b64u(credId),
        rawId: b64u(credId),
        type: "public-key",
        response: { clientDataJSON: b64u(clientData), authenticatorData: b64u(authData), signature: b64u(derSignature(raw)) },
        clientExtensionResults: {},
      }
    },
  }
}

// ─── Driving the function ────────────────────────────────────────────────────

let env: Env
let cookie = ""

async function call(method: string, path: string, body?: unknown, { origin = ORIGIN, withCookie = true } = {}) {
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (method !== "GET" && origin) headers.Origin = origin
  if (withCookie && cookie) headers.Cookie = cookie
  const request = new Request(`${ORIGIN}/api/progress/${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  const res = await onRequest({ request, env, params: { path: path.split("/") } })
  const setCookie = res.headers.get("Set-Cookie")
  if (setCookie) cookie = setCookie.split(";")[0]
  return { status: res.status, body: (await res.json()) as Record<string, unknown>, setCookie }
}

async function registerPasskey(key: Awaited<ReturnType<typeof softPasskey>>, setupCode = "correct horse battery staple") {
  const opts = await call("POST", "register/options", { setupCode })
  expect(opts.status).toBe(200)
  const { options, challengeId } = opts.body as { options: { challenge: string }; challengeId: string }
  return call("POST", "register/verify", { challengeId, setupCode, response: await key.register(options.challenge) })
}

async function signIn(key: Awaited<ReturnType<typeof softPasskey>>) {
  const opts = await call("POST", "login/options", {})
  const { options, challengeId } = opts.body as { options: { challenge: string }; challengeId: string }
  return call("POST", "login/verify", { challengeId, response: await key.sign(options.challenge) })
}

beforeEach(() => {
  env = { DB: fakeD1(), PASSKEY_SETUP_CODE: "correct horse battery staple" }
  cookie = ""
})

const SET = { date: "2026-12-02", exercise: "pec-deck-chest-fly", set: 1, weight: 40, reps: 12, day: "wednesday" }

describe("progress API: passkeys", () => {
  it("says the database is missing instead of crashing", async () => {
    env = {}
    expect((await call("GET", "session")).status).toBe(503)
  })

  it("starts signed out with setup open", async () => {
    expect((await call("GET", "session")).body).toEqual({ signedIn: false, hasPasskey: false, setupOpen: true })
  })

  it("refuses registration without the right setup code, or when setup is closed", async () => {
    expect((await call("POST", "register/options", {})).status).toBe(403)
    expect((await call("POST", "register/options", { setupCode: "guess" })).status).toBe(403)
    env.PASSKEY_SETUP_CODE = undefined
    const closed = await call("POST", "register/options", { setupCode: "correct horse battery staple" })
    expect(closed.status).toBe(403)
    expect(closed.body.message).toMatch(/PASSKEY_SETUP_CODE/)
  })

  it("registers the first passkey, signs in, and signs out", async () => {
    const key = await softPasskey()
    const reg = await registerPasskey(key)
    expect(reg.status).toBe(200)
    expect(reg.setCookie).toMatch(/^pt_session=[\w-]+; Path=\/api\/progress; HttpOnly; SameSite=Strict; Max-Age=2592000; Secure$/)
    expect((await call("GET", "session")).body).toEqual({ signedIn: true, hasPasskey: true, setupOpen: true })

    expect((await call("POST", "logout", {})).status).toBe(200)
    expect((await call("GET", "session")).body.signedIn).toBe(false)

    const login = await signIn(key)
    expect(login.status).toBe(200)
    expect((await call("GET", "session")).body.signedIn).toBe(true)
  })

  it("won't let a second person register once a passkey exists, even with the setup code", async () => {
    await registerPasskey(await softPasskey())
    cookie = ""
    const res = await call("POST", "register/options", { setupCode: "correct horse battery staple" })
    expect(res.status).toBe(403)
    expect(res.body.message).toMatch(/Sign in first/)
  })

  it("lets a signed-in owner add a second device", async () => {
    await registerPasskey(await softPasskey())
    const phone = await softPasskey()
    expect((await registerPasskey(phone, "")).status).toBe(200)
    cookie = ""
    expect((await signIn(phone)).status).toBe(200)
  })

  it("rejects an unknown passkey, a reused challenge, and a response for another origin", async () => {
    const key = await softPasskey()
    await registerPasskey(key)
    cookie = ""

    expect((await signIn(await softPasskey())).status).toBe(401)

    const opts = await call("POST", "login/options", {})
    const { options, challengeId } = opts.body as { options: { challenge: string }; challengeId: string }
    const response = await key.sign(options.challenge)
    expect((await call("POST", "login/verify", { challengeId, response })).status).toBe(200)
    cookie = ""
    expect((await call("POST", "login/verify", { challengeId, response })).status).toBe(400)

    const again = await call("POST", "login/options", {})
    const b = again.body as { options: { challenge: string }; challengeId: string }
    const phished = await key.sign(b.options.challenge, "https://evil.example")
    expect((await call("POST", "login/verify", { challengeId: b.challengeId, response: phished })).status).toBe(401)
    expect((await call("GET", "session")).body.signedIn).toBe(false)
  })

  it("rejects an expired challenge", async () => {
    const key = await softPasskey()
    await registerPasskey(key)
    cookie = ""
    const opts = await call("POST", "login/options", {})
    const { options, challengeId } = opts.body as { options: { challenge: string }; challengeId: string }
    vi.useFakeTimers({ now: Date.now() + 6 * 60 * 1000, toFake: ["Date"] })
    try {
      expect((await call("POST", "login/verify", { challengeId, response: await key.sign(options.challenge) })).status).toBe(400)
    } finally {
      vi.useRealTimers()
    }
  })

  it("refuses writes from other sites", async () => {
    expect((await call("POST", "login/options", {}, { origin: "https://evil.example" })).status).toBe(403)
    expect((await call("POST", "login/options", {}, { origin: "" })).status).toBe(403)
  })
})

describe("progress API: sets", () => {
  it("needs a session", async () => {
    expect((await call("GET", "sets")).status).toBe(401)
    expect((await call("PUT", "sets", SET)).status).toBe(401)
  })

  it("logs, updates and deletes a set", async () => {
    await registerPasskey(await softPasskey())

    expect((await call("PUT", "sets", SET)).status).toBe(200)
    expect((await call("PUT", "sets", { ...SET, set: 2, weight: 42.5, reps: 10 })).status).toBe(200)
    expect((await call("PUT", "sets", { ...SET, reps: 11 })).status).toBe(200) // same set again: an update
    expect((await call("GET", "sets")).body.sets).toEqual([
      { ...SET, reps: 11 },
      { ...SET, set: 2, weight: 42.5, reps: 10 },
    ])

    expect((await call("DELETE", "sets", { date: SET.date, exercise: SET.exercise, set: 1 })).status).toBe(200)
    expect((await call("GET", "sets")).body.sets).toEqual([{ ...SET, set: 2, weight: 42.5, reps: 10 }])
  })

  it("rejects out-of-range sets", async () => {
    await registerPasskey(await softPasskey())
    for (const bad of [
      { ...SET, date: "2026-02-30" },
      { ...SET, exercise: "Pec Deck" },
      { ...SET, set: 0 },
      { ...SET, weight: -5 },
      { ...SET, weight: "40" },
      { ...SET, reps: 2.5 },
      { ...SET, day: "funday" },
    ]) {
      expect((await call("PUT", "sets", bad)).status, JSON.stringify(bad)).toBe(400)
    }
  })
})
