const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? ""

export interface ApiEnvelope<T> {
  success: boolean
  message: string
  data?: T
  errors?: unknown
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

/**
 * Typed fetch wrapper for the KrishiHaat API. Every request goes through
 * here: it prefixes `NEXT_PUBLIC_API_URL`, parses the shared response
 * envelope (`{ success, message, data }`) and throws `ApiError` on failure
 * so callers only handle their own loading / error / empty / success states.
 */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
  })

  const payload = (await response
    .json()
    .catch(() => null)) as ApiEnvelope<T> | null

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.message ?? `Request failed with status ${response.status}`,
      response.status
    )
  }

  return payload.data as T
}
