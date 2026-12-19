/**
 * Archive service (mocked): folder tree, matter/case file lists, bulk status
 * updates (move / archive / export / change permissions) and physical
 * box/shelf location lookups. State lives in memory for the session.
 */
import { archiveFolders, physicalBoxes } from "@/lib/data/archive"
import { documents } from "@/lib/data/documents"
import { delay, fail, ok } from "@/lib/services/mock"
import { buildTree } from "@/lib/tree"
import type {
  ArchiveFile,
  ArchiveFolder,
  ArchiveFolderNode,
  BatchActionRequest,
  BatchActionResult,
  PhysicalLocationRecord,
} from "@/lib/types/archive"
import type { ServiceResult } from "@/lib/types/common"

const files: ArchiveFile[] = documents.map((d) => ({ ...d, archived: false }))

export async function getFolderTree(): Promise<ArchiveFolderNode[]> {
  await delay()
  return buildTree(archiveFolders)
}

export async function getFolder(id: string): Promise<ServiceResult<ArchiveFolder>> {
  await delay(100)
  const folder = archiveFolders.find((f) => f.id === id)
  return folder ? ok(folder) : fail("not_found", `Folder ${id} not found.`)
}

/** Ids of a folder and all of its descendants. */
function subtreeIds(folderId: string): Set<string> {
  const ids = new Set([folderId])
  let grew = true
  while (grew) {
    grew = false
    for (const f of archiveFolders) {
      if (f.parentId && ids.has(f.parentId) && !ids.has(f.id)) {
        ids.add(f.id)
        grew = true
      }
    }
  }
  return ids
}

/**
 * Matter/case file list. Group folders (e.g. "Litigation") list every file
 * filed in their sub-folders; pass `null` for the whole repository.
 */
export async function getFolderDocuments(folderId: string | null): Promise<ArchiveFile[]> {
  await delay()
  const scope = folderId ? subtreeIds(folderId) : null
  return files
    .filter((d) => !scope || scope.has(d.folderId))
    .map((d) => ({ ...d }))
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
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
  const selected = files.filter((f) => request.documentIds.includes(f.id))
  for (const file of selected) {
    if (request.action === "move" && request.targetFolderId) file.folderId = request.targetFolderId
    if (request.action === "archive") file.archived = true
    if (request.action === "change_permissions" && request.accessLevel) {
      file.accessLevel = request.accessLevel
    }
  }
  const exportUrl =
    request.action === "export"
      ? `/mock-exports/archive-${Date.now()}.zip?signature=mock&expires=300`
      : undefined
  return ok({ action: request.action, affected: selected.length, exportUrl })
}

/** Physical box/shelf record for the location tracking link. */
export async function getPhysicalLocation(
  box: string
): Promise<ServiceResult<PhysicalLocationRecord>> {
  await delay(150)
  const record = physicalBoxes.find((b) => b.box === box)
  return record ? ok(record) : fail("not_found", `Box ${box} is not in the register.`)
}
