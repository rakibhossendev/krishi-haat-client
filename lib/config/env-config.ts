import "server-only"

/**
 * Server-only environment access (route handlers and `lib/auth.ts`).
 *
 * Client components must NEVER import this module — it throws when a value
 * is missing and would crash the browser bundle, and it guards secrets that
 * must not reach the client. In client code, read `process.env.NEXT_PUBLIC_*`
 * directly instead.
 */
function getEnvValue(envName: string): string {
  const value = process.env[envName]
  if (!value) {
    throw new Error(`Missing required environment variable: ${envName}`)
  }
  return value
}

function getOptionalEnvValue(envName: string): string | undefined {
  const value = process.env[envName]?.trim()
  return value ? value : undefined
}

export const env = {
  BETTER_AUTH_URL: getEnvValue("BETTER_AUTH_URL"),
  BETTER_AUTH_SECRET: getEnvValue("BETTER_AUTH_SECRET"),
  MONGODB_BASE_URL: getEnvValue("MONGODB_BASE_URL"),
  IMAGEBB_API_KEY: getOptionalEnvValue("IMAGEBB_API_KEY"),
  /** Optional — Google sign-in stays disabled until both values exist. */
  GOOGLE_CLIENT_ID: getOptionalEnvValue("GOOGLE_CLIENT_ID"),
  GOOGLE_CLIENT_SECRET: getOptionalEnvValue("GOOGLE_CLIENT_SECRET"),
}
