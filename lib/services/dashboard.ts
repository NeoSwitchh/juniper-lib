/** Dashboard service (mocked): summary stats and ingestion activity. */
import { archiveTotals, ingestionActivity } from "@/lib/data/dashboard"
import { delay } from "@/lib/services/mock"
import type { DashboardStats, IngestionActivityPoint } from "@/lib/types/dashboard"

export async function getDashboardStats(): Promise<DashboardStats> {
  await delay()
  return { ...archiveTotals }
}

export async function getIngestionActivity(days = 14): Promise<IngestionActivityPoint[]> {
  await delay()
  return ingestionActivity.slice(-days)
}
