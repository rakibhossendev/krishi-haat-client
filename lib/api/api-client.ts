import type { ApiEnvelope, ListResult } from "@/types/api"

import { ApiError } from "./api-error"
import { clearAuthToken, getAuthToken } from "./get-auth-token"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? ""
const NETWORK_ERROR_MESSAGE = "Could not reach the server. Please try again."

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

interface RequestOptions {
  /** Plain objects are JSON-encoded; `FormData` is sent as-is (no Content-Type). */
  body?: unknown
  /** Cancels the request — lets live search drop stale responses. */
  signal?: AbortSignal
}

/**
 * Typed fetch wrapper for the KrishiHaat API — the single place that knows
 * the base URL, the shared response envelope and how to authenticate.
 * Every request carries the BetterAuth JWT as a Bearer header when a
 * session exists, plus `credentials: "include"` for cookie-based auth.
 */
export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "body">): Promise<T> =>
    request<T>("GET", path, options),

  /** Like `get`, but also returns the top-level `pagination` metadata. */
  getWithMeta: <T>(
    path: string,
    options?: Omit<RequestOptions, "body">
  ): Promise<ListResult<T>> => requestWithMeta<T>("GET", path, options),

  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "body">
  ): Promise<T> => request<T>("POST", path, { ...options, body }),

  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "body">
  ): Promise<T> => request<T>("PUT", path, { ...options, body }),

  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "body">
  ): Promise<T> => request<T>("PATCH", path, { ...options, body }),

  delete: <T>(path: string, options?: RequestOptions): Promise<T> =>
    request<T>("DELETE", path, options),
}

async function request<T>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const envelope = await fetchEnvelope(method, path, options)
  return envelope.data as T
}

async function requestWithMeta<T>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {}
): Promise<ListResult<T>> {
  const envelope = await fetchEnvelope(method, path, options)
  return { data: envelope.data as T, pagination: envelope.pagination }
}

/**
 * Runs one HTTP call against the API and returns its parsed envelope.
 * Throws `ApiError` for HTTP failures, JSON errors and network failures;
 * only an `AbortError` propagates untouched so callers can ignore it.
 */
async function fetchEnvelope(
  method: HttpMethod,
  path: string,
  options: RequestOptions,
  retriedAfterRefresh = false
): Promise<ApiEnvelope<unknown>> {
  const { body, signal } = options
  const headers: Record<string, string> = { Accept: "application/json" }

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData
  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json"
  }

  const token = await getAuthToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      signal,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? (body as FormData)
            : JSON.stringify(body),
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error
    }
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0)
  }

  // A stale/expired JWT → drop the cache, fetch a fresh one, replay once.
  if (response.status === 401 && token && !retriedAfterRefresh) {
    clearAuthToken()
    const freshToken = await getAuthToken()
    if (freshToken) {
      return fetchEnvelope(method, path, options, true)
    }
  }

  const envelope = await readEnvelope(response)

  if (!response.ok || !envelope.success) {
    throw new ApiError(
      envelope.message || `Request failed with status ${response.status}`,
      response.status,
      envelope.errors
    )
  }

  return envelope
}

/**
 * Parses the shared envelope defensively: non-JSON bodies (e.g. a proxy's
 * HTML error page) and malformed payloads become a synthetic envelope built
 * from the HTTP status instead of crashing the caller.
 */
async function readEnvelope(response: Response): Promise<ApiEnvelope<unknown>> {
  const fallback: ApiEnvelope<unknown> = {
    success: response.ok,
    message: `Request failed with status ${response.status}`,
  }

  const contentType = response.headers.get("content-type") ?? ""
  if (!contentType.includes("application/json")) {
    return fallback
  }

  const payload: unknown = await response.json().catch(() => null)
  if (!isEnvelope(payload)) {
    return fallback
  }

  return payload
}

/** Type guard for the backend's response envelope. */
function isEnvelope(payload: unknown): payload is ApiEnvelope<unknown> {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "success" in payload &&
    typeof payload.success === "boolean" &&
    "message" in payload &&
    typeof payload.message === "string"
  )
}
