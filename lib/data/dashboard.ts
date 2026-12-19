import type { IngestionActivityPoint } from "@/lib/types/dashboard"

/** Archive totals that are not derivable from the small document mock set. */
export const archiveTotals = {
  totalDocuments: 12_480,
  digitized: 8_215,
  physical: 4_265,
  pendingOcr: 312,
  storageUsedBytes: 386_000_000_000,
  storageQuotaBytes: 1_000_000_000_000,
}

export const ingestionActivity: IngestionActivityPoint[] = [
  { date: "2026-12-06", uploaded: 120, ocrCompleted: 98 },
  { date: "2026-12-07", uploaded: 85, ocrCompleted: 90 },
  { date: "2026-12-08", uploaded: 40, ocrCompleted: 52 },
  { date: "2026-12-09", uploaded: 160, ocrCompleted: 110 },
  { date: "2026-12-10", uploaded: 210, ocrCompleted: 175 },
  { date: "2026-12-11", uploaded: 180, ocrCompleted: 190 },
  { date: "2026-12-12", uploaded: 95, ocrCompleted: 120 },
  { date: "2026-12-13", uploaded: 60, ocrCompleted: 70 },
  { date: "2026-12-14", uploaded: 140, ocrCompleted: 101 },
  { date: "2026-12-15", uploaded: 230, ocrCompleted: 160 },
  { date: "2026-12-16", uploaded: 175, ocrCompleted: 182 },
  { date: "2026-12-17", uploaded: 205, ocrCompleted: 170 },
  { date: "2026-12-18", uploaded: 150, ocrCompleted: 165 },
  { date: "2026-12-19", uploaded: 72, ocrCompleted: 40 },
]
