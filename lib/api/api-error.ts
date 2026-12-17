/**
 * Error thrown by the API client for any failed request. Carries the HTTP
 * status and the backend's own message, so callers can branch on 401/403
 * and show friendly toasts without ever parsing a response themselves.
 * Status `0` means the server could not be reached at all.
 */
export class ApiError extends Error {
  readonly status: number
  readonly errors: unknown

  constructor(message: string, status: number, errors?: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.errors = errors
  }
}
