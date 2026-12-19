import type { ISODateString } from "@/lib/types/common"
import type { Document } from "@/lib/types/document"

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

/** A recently uploaded document, joined with display names for the dashboard table. */
export interface RecentUpload {
  id: string
  title: string
  client: string
  matterNumber: string
  categoryName: string
  fileType: Document["fileType"]
  fileSizeBytes: number
  digitizationStatus: Document["digitizationStatus"]
  ocrStatus: Document["ocrStatus"]
  uploadedByName: string
  uploadedAt: ISODateString
}
