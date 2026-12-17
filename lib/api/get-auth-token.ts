/**
 * Reusable JWT retrieval for bearer-authenticated API calls.
 *
 * BetterAuth's official `jwt` plugin exposes `GET /api/auth/token` for the
 * current session — this helper fetches that endpoint and keeps the token in
 * memory for slightly less than its 15-minute lifetime. Nothing is ever
 * written to localStorage/sessionStorage, the signing keys never leave the
 * server, and concurrent callers share a single request.
 */

const TOKEN_PATH = "/api/auth/token"
/** Plugin default expiry is 15 min — refresh well before it lapses. */
const TOKEN_TTL_MS = 10 * 60 * 1000
/** No-session / network failures: retry soon without hammering the endpoint. */
const RETRY_AFTER_MS = 30 * 1000

let cachedToken: string | null = null
let cacheExpiresAt = 0
let inFlight: Promise<string | null> | null = null

/**
 * Returns the current session's JWT, or `null` when there is no session
 * (or the auth endpoint is unreachable). Results are cached in memory —
 * no persistent storage, no manual token handling.
 */
export function getAuthToken(): Promise<string | null> {
  if (Date.now() < cacheExpiresAt) {
    return Promise.resolve(cachedToken)
  }

  inFlight ??= fetchAuthToken().finally(() => {
    inFlight = null
  })
  return inFlight
}

/** Drops the cached token so the next request fetches a fresh one (after a 401). */
export function clearAuthToken(): void {
  cachedToken = null
  cacheExpiresAt = 0
}

async function fetchAuthToken(): Promise<string | null> {
  try {
    const response = await fetch(TOKEN_PATH, { credentials: "include" })

    if (response.ok) {
      const payload: unknown = await response.json()
      if (
        typeof payload === "object" &&
        payload !== null &&
        "token" in payload &&
        typeof payload.token === "string" &&
        payload.token.length > 0
      ) {
        cachedToken = payload.token
        cacheExpiresAt = Date.now() + TOKEN_TTL_MS
        return cachedToken
      }
    }
  } catch {
    // Network failure — fall through to the shared "no token" path below.
  }

  cachedToken = null
  cacheExpiresAt = Date.now() + RETRY_AFTER_MS
  return null
}
