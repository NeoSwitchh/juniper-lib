/**
 * Documents service (mocked): listing, detail, versions, OCR queue,
 * batch upload with antivirus scan states and signed download URLs.
 */
import { clients } from "@/lib/data/clients"
import { documentFullText, documentVersions, documents, ocrQueue } from "@/lib/data/documents"
import { getAuditLogs, recordAuditEvent } from "@/lib/services/admin"
import type { AuditLogEntry } from "@/lib/types/admin"
import { delay, fail, ok, paginate } from "@/lib/services/mock"
import type { User } from "@/lib/types/auth"
import type { Paginated, PageRequest, ServiceResult } from "@/lib/types/common"
import type {
  BatchUploadMetadata,
  Client,
  Document,
  DocumentEvent,
  DocumentFileType,
  DocumentVersion,
  EntityTag,
  OcrQueueItem,
  QueueDispatchResult,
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
  return ocrState.map((item) => ({ ...item }))
}

/** In-memory OCR queue so status changes survive between polls. */
const ocrState: OcrQueueItem[] = ocrQueue.map((item) => ({ ...item }))

function mockExtraction(documentId: string): Pick<OcrQueueItem, "extractedText" | "entities"> {
  const doc = documents.find((d) => d.id === documentId)
  if (!doc) return { extractedText: "", entities: [] }
  const date = formatLongDate(doc.uploadedAt)
  return {
    extractedText: `${doc.title.toUpperCase()}\nClient: ${doc.client}\nMatter: ${doc.matterNumber}\nDated: ${date}\n\nThis document was digitised and processed by the OCR engine. Please verify the extracted text against the original scan before approval.`,
    entities: [
      { type: "date", value: date, confidence: 0.91 },
      { type: "name", value: doc.client, confidence: 0.88 },
      { type: "case_id", value: doc.matterNumber, confidence: 0.96 },
    ],
  }
}

function formatLongDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso))
}

/**
 * Simulates the OCR worker for real-time monitoring: each poll moves one
 * "pending" job to "processing" and finishes one "processing" job.
 */
export async function pollOcrQueue(): Promise<OcrQueueItem[]> {
  await delay(150)
  const processing = ocrState.find((q) => q.status === "processing")
  if (processing) {
    Object.assign(processing, {
      status: "needs_review",
      confidence: 0.87,
      ...mockExtraction(processing.documentId),
    })
  }
  const pending = ocrState.find((q) => q.status === "pending")
  if (pending) pending.status = "processing"
  return ocrState.map((item) => ({ ...item }))
}

export async function rerunOcr(documentId: string): Promise<ServiceResult<OcrQueueItem>> {
  await delay()
  const item = ocrState.find((q) => q.documentId === documentId)
  if (!item) return fail("not_found", `No OCR job for ${documentId}.`)
  Object.assign(item, { status: "processing", confidence: 0, extractedText: "", entities: [] })
  return ok({ ...item })
}

export async function approveOcr(
  documentId: string,
  correctedText: string,
  entities?: EntityTag[]
): Promise<ServiceResult<OcrQueueItem>> {
  await delay()
  const item = ocrState.find((q) => q.documentId === documentId)
  if (!item) return fail("not_found", `No OCR job for ${documentId}.`)
  if (item.status !== "needs_review") {
    return fail("not_reviewable", "Only jobs awaiting review can be approved.")
  }
  if (!correctedText.trim()) return fail("empty_text", "Extracted text cannot be empty.")
  Object.assign(item, {
    extractedText: correctedText,
    entities: entities ?? item.entities,
    status: "approved",
  })
  return ok({ ...item })
}

export async function listClients(): Promise<Client[]> {
  await delay(100)
  return clients
}

/** Hands successfully scanned uploads to the background OCR worker queue. */
export async function dispatchToOcrQueue(
  jobs: UploadJob[]
): Promise<ServiceResult<QueueDispatchResult>> {
  await delay()
  const ready = jobs.filter((j) => j.state === "done" && j.scanStatus === "clean")
  if (ready.length === 0) return fail("nothing_to_dispatch", "No clean uploads to dispatch.")
  return ok({ queue: "ocr-ingest", dispatched: ready.length, jobIds: ready.map((j) => j.id) })
}

/** RBAC scope: read-only clients may only see their own client's documents. */
export function canViewDocument(user: User, doc: Document): boolean {
  if (user.role === "read_only_client") return doc.client === user.name
  return true
}

/** Download/print rights: clients and auditors are view-only. */
export function canDownloadDocument(user: User): boolean {
  return user.role !== "read_only_client" && user.role !== "auditor"
}

/** Logs a view/download/print to the audit trail (mocked). */
export function logDocumentEvent(user: User, documentId: string, event: DocumentEvent) {
  return recordAuditEvent({ userId: user.id, userName: user.name, action: event, documentId })
}

/** Most recent audit entries for one document (audit log widget). */
export async function getDocumentAuditTrail(documentId: string, limit = 8): Promise<AuditLogEntry[]> {
  return (await getAuditLogs({ documentId }, { pageSize: limit })).items
}

/** Full OCR text of a document, if any (used by the previewer). */
export async function getDocumentText(documentId: string): Promise<string> {
  await delay(100)
  const queued = ocrState.find((q) => q.documentId === documentId)
  return documentFullText[documentId] ?? queued?.extractedText ?? ""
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

/** Advances a mocked upload job one step (progress → scanning → clean/infected). */
export function advanceUploadJob(job: UploadJob): UploadJob {
  if (job.state === "rejected" || job.state === "done") return job
  if (job.progress < 100) {
    const progress = Math.min(100, job.progress + 25)
    return { ...job, state: "uploading", progress }
  }
  if (job.scanStatus === "pending") return { ...job, state: "scanning", scanStatus: "scanning" }
  // Mock antivirus: EICAR-style test names are flagged as infected.
  if (/eicar|virus|malware/i.test(job.fileName)) {
    return {
      ...job,
      state: "rejected",
      scanStatus: "infected",
      error: "Malware detected — file quarantined.",
    }
  }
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
