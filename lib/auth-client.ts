import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

import type { auth } from "./auth"

/**
 * BetterAuth React client. Same-origin by default (the auth route handler
 * lives in this app at `/api/auth/*`), so no base URL is needed.
 *
 * `inferAdditionalFields<typeof auth>()` gives the client accurate types for
 * the custom user fields (role, phone, district, farmName, isVerified) —
 * it is a type-only dependency on the server config, erased at build time.
 */
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
})
