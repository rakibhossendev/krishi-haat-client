/** The error shape BetterAuth's client returns (`{ code, message, status }`). */
type AuthErrorLike = {
  code?: string
  message?: string
  status?: number
} | null

/**
 * Turns a BetterAuth error into a friendly toast message.
 * `fallback` is used when the server gives us nothing useful.
 */
export function authErrorMessage(
  error: AuthErrorLike,
  fallback: string
): string {
  if (!error) return fallback

  const { code, message, status } = error

  if (code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
    return "An account with this email already exists. Try logging in instead."
  }
  if (code === "INVALID_EMAIL_OR_PASSWORD") {
    return "Incorrect email or password."
  }
  if (code === "PASSWORD_TOO_SIMPLE" || code === "PASSWORD_TOO_SHORT") {
    return message ?? "Password does not meet the requirements."
  }
  if (code === "PROVIDER_NOT_FOUND") {
    // OAuth keys are not in .env.local yet — tell the user the real story.
    return fallback
  }
  if (
    code === "MISSING_FARM_NAME" ||
    code === "MISSING_PROFILE_FIELD" ||
    code === "EMAIL_PASSWORD_SIGN_UP_DISABLED"
  ) {
    return message ?? fallback
  }
  if ((status ?? 0) >= 500) {
    return "Something went wrong on our side. Please try again."
  }
  return message || fallback
}
