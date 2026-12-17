/** Pagination metadata returned as a top-level field by list endpoints. */
export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

/** Shared backend envelope: `{ success, message, data?, pagination? }`. */
export interface ApiEnvelope<T> {
  success: boolean
  message: string
  data?: T
  errors?: unknown
  pagination?: PaginationMeta
}

/** Result of a paginated list call: the page of data plus its metadata. */
export interface ListResult<T> {
  data?: T
  pagination?: PaginationMeta
}
