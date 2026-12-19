export interface DashboardStats {
  totalDocuments: number
  digitized: number
  physical: number
  pendingOcr: number
  storageUsedBytes: number
  storageQuotaBytes: number
}

export interface IngestionActivityPoint {
  /** Date in YYYY-MM-DD format. */
  date: string
  uploaded: number
  ocrCompleted: number
}
