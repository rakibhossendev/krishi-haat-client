/**
 * Safe user shape returned by `GET /api/users` — the server whitelists these
 * fields, so no password, session or token data can ever appear here.
 */
export interface UserSummary {
  _id: string
  name: string
  email: string
  role: string
  phone?: string | null
  district?: string | null
  isVerified: boolean
  emailVerified: boolean
  createdAt: string
  updatedAt?: string
}
