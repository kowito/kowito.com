/*
 * Browser side of the progress API (lib/progress/server.ts): passkey ceremonies and set logging.
 */

import { startAuthentication, startRegistration } from "@simplewebauthn/browser"
import type { LoggedSet, SessionState } from "./shared"

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api/progress/${path}`, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.")
  }
  const data = (await res.json().catch(() => null)) as { message?: string } | null
  if (!data) throw new ApiError(res.status, "The progress API isn't running here. Use `pnpm dev:pages` locally.")
  if (!res.ok) throw new ApiError(res.status, data.message ?? `Request failed (HTTP ${res.status})`)
  return data as T
}

/** Turns a cancelled or failed passkey prompt into a short message. */
function passkeyError(err: unknown): Error {
  if (err instanceof ApiError) return err
  const name = (err as { name?: string })?.name
  if (name === "NotAllowedError" || name === "AbortError") return new Error("Passkey prompt was cancelled.")
  if (name === "InvalidStateError") return new Error("This device already has a passkey for this log.")
  return new Error((err as Error)?.message || "Passkey failed.")
}

type Ceremony<O> = { options: O; challengeId: string }

export const getSession = () => api<SessionState>("GET", "session")

export async function createPasskey(setupCode?: string): Promise<void> {
  try {
    const { options, challengeId } = await api<Ceremony<Parameters<typeof startRegistration>[0]["optionsJSON"]>>(
      "POST",
      "register/options",
      { setupCode },
    )
    const response = await startRegistration({ optionsJSON: options })
    await api("POST", "register/verify", { challengeId, setupCode, response })
  } catch (err) {
    throw passkeyError(err)
  }
}

export async function signIn(): Promise<void> {
  try {
    const { options, challengeId } = await api<Ceremony<Parameters<typeof startAuthentication>[0]["optionsJSON"]>>(
      "POST",
      "login/options",
      {},
    )
    const response = await startAuthentication({ optionsJSON: options })
    await api("POST", "login/verify", { challengeId, response })
  } catch (err) {
    throw passkeyError(err)
  }
}

export const signOut = () => api("POST", "logout", {})

export const listSets = () => api<{ sets: LoggedSet[] }>("GET", "sets").then((r) => r.sets)

export const saveSet = (set: LoggedSet) => api<{ set: LoggedSet }>("PUT", "sets", set).then((r) => r.set)

export const removeSet = (key: Pick<LoggedSet, "date" | "exercise" | "set">) => api("DELETE", "sets", key)
