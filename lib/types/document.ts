import type { ISODateString } from "@/lib/types/common"

export type DocumentAccessLevel =
  | "public"
  | "internal"
  | "confidential"
  | "privileged"

export type DigitizationStatus = "digitized" | "physical" | "in_progress"

export type OcrStatus = "pending" | "processing" | "needs_review" | "approved" | "failed"

export type ScanStatus = "pending" | "scanning" | "clean" | "infected"

export type DocumentFileType = "pdf" | "tiff" | "png"

export interface PhysicalLocation {
  box: string
  shelf: string
  room: string
}

export interface Document {
  id: string
  title: string
  client: string
  matterNumber: string
  categoryId: string
  accessLevel: DocumentAccessLevel
  fileType: DocumentFileType
  fileSizeBytes: number
  pageCount: number
  digitizationStatus: DigitizationStatus
  ocrStatus: OcrStatus
  folderId: string
  physicalLocation: PhysicalLocation | null
  tags: string[]
  /** Custom metadata defined by the category schema. */
  metadata: Record<string, string>
  uploadedBy: string
  uploadedAt: ISODateString
  updatedAt: ISODateString
  currentVersion: number
}

export interface DocumentVersion {
  documentId: string
  version: number
  createdBy: string
  createdAt: ISODateString
  note: string
}

export type EntityType = "date" | "name" | "case_id"

export interface EntityTag {
  type: EntityType
  value: string
  confidence: number
}

export interface OcrQueueItem {
  documentId: string
  status: OcrStatus
  confidence: number
  extractedText: string
  entities: EntityTag[]
  queuedAt: ISODateString
}

export interface BatchUploadMetadata {
  client: string
  matterNumber: string
  categoryId: string
  accessLevel: DocumentAccessLevel
}

export interface UploadFileDescriptor {
  name: string
  sizeBytes: number
  mimeType: string
}

export interface UploadJob {
  id: string
  fileName: string
  sizeBytes: number
  progress: number
  scanStatus: ScanStatus
  state: "queued" | "uploading" | "scanning" | "done" | "rejected"
  error?: string
}

export interface Client {
  id: string
  name: string
}

/** Result of handing finished uploads to the background OCR worker queue. */
export interface QueueDispatchResult {
  queue: string
  dispatched: number
  jobIds: string[]
}

export type DocumentEvent = "view" | "download" | "print"

export interface SignedUrl {
  url: string
  expiresAt: ISODateString
}
