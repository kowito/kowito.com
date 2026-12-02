/*
 * Cloudflare Pages Function for /api/progress/*: passkey sign-in and the workout log.
 * The logic lives in lib/progress/server.ts. Needs a D1 database bound as DB and, to
 * register the first passkey, a PASSKEY_SETUP_CODE secret (Pages → Settings).
 */

import { handle, type Env } from "../../../lib/progress/server"

type Context = { request: Request; env: Env; params: { path?: string | string[] } }

export function onRequest({ request, env, params }: Context): Promise<Response> {
  const path = Array.isArray(params.path) ? params.path : params.path ? [params.path] : []
  return handle(request, env, path)
}
