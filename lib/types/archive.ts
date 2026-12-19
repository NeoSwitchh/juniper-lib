import type { DocumentAccessLevel } from "@/lib/types/document"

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
}
