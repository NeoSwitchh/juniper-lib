/** Dashboard service (mocked): summary stats, ingestion activity and recent uploads. */
import { categories } from "@/lib/data/categories"
import { archiveTotals, ingestionActivity } from "@/lib/data/dashboard"
import { users } from "@/lib/data/users"
import { getRecentUploads as getRecentDocuments } from "@/lib/services/documents"
import { delay } from "@/lib/services/mock"
import type {
  DashboardStats,
  IngestionActivityPoint,
  RecentUpload,
} from "@/lib/types/dashboard"

export async function getDashboardStats(): Promise<DashboardStats> {
  await delay()
  return { ...archiveTotals }
}

export async function getIngestionActivity(
  days = 14
): Promise<IngestionActivityPoint[]> {
  await delay()
  return ingestionActivity.slice(-days)
}

/** Most recent uploads with uploader and category names resolved. */
export async function getRecentUploadRows(limit = 5): Promise<RecentUpload[]> {
  const docs = await getRecentDocuments(limit)
  return docs.map((doc) => ({
    id: doc.id,
    title: doc.title,
    client: doc.client,
    matterNumber: doc.matterNumber,
    categoryName:
      categories.find((c) => c.id === doc.categoryId)?.name ?? "Uncategorized",
    fileType: doc.fileType,
    fileSizeBytes: doc.fileSizeBytes,
    digitizationStatus: doc.digitizationStatus,
    ocrStatus: doc.ocrStatus,
    uploadedByName:
      users.find((u) => u.id === doc.uploadedBy)?.name ?? "Unknown",
    uploadedAt: doc.uploadedAt,
  }))
}
