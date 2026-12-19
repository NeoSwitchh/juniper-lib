/** ISO-8601 timestamp string, e.g. "2026-12-19T08:30:00Z". */
export type ISODateString = string

/** Standard envelope returned by every service call. */
export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ServiceError }

export interface ServiceError {
  code: string
  message: string
}

export interface PageRequest {
  page?: number
  pageSize?: number
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
