/** Archive service (mocked): folder tree, matter files and batch actions. */
import { archiveFolders } from "@/lib/data/archive"
import { documents } from "@/lib/data/documents"
import { delay, fail, ok } from "@/lib/services/mock"
import { buildTree } from "@/lib/tree"
import type {
  ArchiveFolder,
  ArchiveFolderNode,
  BatchActionRequest,
  BatchActionResult,
} from "@/lib/types/archive"
import type { ServiceResult } from "@/lib/types/common"
import type { Document } from "@/lib/types/document"

export async function getFolderTree(): Promise<ArchiveFolderNode[]> {
  await delay()
  return buildTree(archiveFolders)
}

export async function getFolder(id: string): Promise<ServiceResult<ArchiveFolder>> {
  await delay(100)
  const folder = archiveFolders.find((f) => f.id === id)
  return folder ? ok(folder) : fail("not_found", `Folder ${id} not found.`)
}

/** Documents filed in a folder (matter/case file list). */
export async function getFolderDocuments(folderId: string): Promise<Document[]> {
  await delay()
  return documents.filter((d) => d.folderId === folderId)
}

export async function runBatchAction(
  request: BatchActionRequest
): Promise<ServiceResult<BatchActionResult>> {
  await delay()
  if (request.documentIds.length === 0) {
    return fail("empty_selection", "Select at least one document.")
  }
  if (request.action === "move" && !request.targetFolderId) {
    return fail("missing_target", "Choose a destination folder.")
  }
  if (request.action === "change_permissions" && !request.accessLevel) {
    return fail("missing_access_level", "Choose an access level.")
  }
  return ok({ action: request.action, affected: request.documentIds.length })
}
