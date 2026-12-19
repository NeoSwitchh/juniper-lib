import type { ServiceError, ServiceResult, Paginated } from "@/lib/types/common"

/** Simulated network latency for mock services (ms). */
export const MOCK_LATENCY_MS = 300

export function delay(ms: number = MOCK_LATENCY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function ok<T>(data: T): ServiceResult<T> {
  return { ok: true, data }
}

export function fail<T>(code: string, message: string): ServiceResult<T> {
  const error: ServiceError = { code, message }
  return { ok: false, error }
}

export function paginate<T>(items: T[], page = 1, pageSize = 10): Paginated<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(Math.max(1, page), totalPages)
  const start = (current - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    total: items.length,
    page: current,
    pageSize,
    totalPages,
  }
}
