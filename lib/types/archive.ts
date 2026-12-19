import type { Document, DocumentAccessLevel } from "@/lib/types/document"
import type { ISODateString } from "@/lib/types/common"

export interface ArchiveFolder {
  id: string
  name: string
  parentId: string | null
  /** Matter / case number when the folder represents a matter file. */
  matterNumber?: string
  client?: string
}

export interface ArchiveFolderNode extends ArchiveFolder {
  children: ArchiveFolderNode[]
}

/** A document as listed in the archive browser, with its repository status. */
export interface ArchiveFile extends Document {
  archived: boolean
}

export type BatchAction = "move" | "archive" | "export" | "change_permissions"

export interface BatchActionRequest {
  action: BatchAction
  documentIds: string[]
  targetFolderId?: string
  /** New access level for "change_permissions". */
  accessLevel?: DocumentAccessLevel
}

export interface BatchActionResult {
  action: BatchAction
  affected: number
  /** Signed URL of the generated export bundle (action "export"). */
  exportUrl?: string
}

/** Physical storage record behind the box/shelf location tracking link. */
export interface PhysicalLocationRecord {
  barcode: string
  room: string
  shelf: string
  box: string
  custodian: string
  lastAudited: ISODateString
  checkedOut: boolean
}
