/**
 * Documents service (mocked): listing, detail, versions, OCR queue,
 * batch upload with antivirus scan states and signed download URLs.
 */
import { documentVersions, documents, ocrQueue } from "@/lib/data/documents"
import { delay, fail, ok, paginate } from "@/lib/services/mock"
import type { Paginated, PageRequest, ServiceResult } from "@/lib/types/common"
import type {
  BatchUploadMetadata,
  Document,
  DocumentFileType,
  DocumentVersion,
  OcrQueueItem,
  SignedUrl,
  UploadFileDescriptor,
  UploadJob,
} from "@/lib/types/document"

/** Accepted upload formats (client-side validation). */
export const ACCEPTED_UPLOAD_TYPES: Record<string, DocumentFileType> = {
  "application/pdf": "pdf",
  "image/tiff": "tiff",
  "image/png": "png",
}

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024

export function validateUploadFile(file: UploadFileDescriptor): string | null {
  if (!(file.mimeType in ACCEPTED_UPLOAD_TYPES)) return "Only PDF, TIFF and PNG files are allowed."
  if (file.sizeBytes > MAX_UPLOAD_BYTES) return "File exceeds the 100 MB limit."
  return null
}

export async function listDocuments(request: PageRequest = {}): Promise<Paginated<Document>> {
  await delay()
  const sorted = [...documents].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
  return paginate(sorted, request.page, request.pageSize)
}

export async function getRecentUploads(limit = 5): Promise<Document[]> {
  return (await listDocuments({ pageSize: limit })).items
}

export async function getDocument(id: string): Promise<ServiceResult<Document>> {
  await delay()
  const doc = documents.find((d) => d.id === id)
  return doc ? ok(doc) : fail("not_found", `Document ${id} not found.`)
}

export async function getVersions(documentId: string): Promise<DocumentVersion[]> {
  await delay()
  return documentVersions
    .filter((v) => v.documentId === documentId)
    .sort((a, b) => b.version - a.version)
}

export async function getOcrQueue(): Promise<OcrQueueItem[]> {
  await delay()
  return ocrQueue
}

export async function approveOcr(
  documentId: string,
  correctedText: string
): Promise<ServiceResult<OcrQueueItem>> {
  await delay()
  const item = ocrQueue.find((q) => q.documentId === documentId)
  if (!item) return fail("not_found", `No OCR job for ${documentId}.`)
  return ok({ ...item, extractedText: correctedText, status: "approved" })
}

/**
 * Creates upload jobs for a batch. Rejected files are returned with
 * state "rejected"; accepted ones are queued for upload + antivirus scan.
 */
export async function createUploadBatch(
  files: UploadFileDescriptor[],
  metadata: BatchUploadMetadata
): Promise<ServiceResult<UploadJob[]>> {
  await delay()
  if (!metadata.client || !metadata.matterNumber || !metadata.categoryId) {
    return fail("invalid_metadata", "Client, matter number and category are required.")
  }
  const stamp = Date.now()
  return ok(
    files.map((file, i): UploadJob => {
      const error = validateUploadFile(file)
      return {
        id: `job-${stamp}-${i}`,
        fileName: file.name,
        sizeBytes: file.sizeBytes,
        progress: 0,
        scanStatus: "pending",
        state: error ? "rejected" : "queued",
        error: error ?? undefined,
      }
    })
  )
}

/** Advances a mocked upload job one step (progress → scanning → done). */
export function advanceUploadJob(job: UploadJob): UploadJob {
  if (job.state === "rejected" || job.state === "done") return job
  if (job.progress < 100) {
    const progress = Math.min(100, job.progress + 25)
    return { ...job, state: "uploading", progress }
  }
  if (job.scanStatus === "pending") return { ...job, state: "scanning", scanStatus: "scanning" }
  return { ...job, state: "done", scanStatus: "clean" }
}

export async function getSignedDownloadUrl(documentId: string): Promise<ServiceResult<SignedUrl>> {
  await delay()
  if (!documents.some((d) => d.id === documentId)) {
    return fail("not_found", `Document ${documentId} not found.`)
  }
  const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString()
  return ok({
    url: `/mock-files/${documentId}?signature=mock&expires=${encodeURIComponent(expiresAt)}`,
    expiresAt,
  })
}
