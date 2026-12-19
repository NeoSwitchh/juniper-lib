"use client"

import { useEffect, useMemo, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useCurrentSession } from "@/components/auth/require-access"
import { BatchActionToolbar } from "@/components/archive/batch-action-toolbar"
import { FolderTree } from "@/components/archive/folder-tree"
import { LocationDialog } from "@/components/archive/location-dialog"
import { MatterFileTable } from "@/components/archive/matter-file-table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { humanize } from "@/lib/format"
import { getFolderDocuments, getFolderTree, runBatchAction } from "@/lib/services/archive"
import { hasAccess } from "@/lib/services/auth"
import { canViewDocument } from "@/lib/services/documents"
import type {
  ArchiveFile,
  ArchiveFolder,
  ArchiveFolderNode,
  BatchActionRequest,
} from "@/lib/types/archive"

function flatten(nodes: ArchiveFolderNode[]): ArchiveFolder[] {
  return nodes.flatMap(({ children, ...folder }) => [folder, ...flatten(children)])
}

type Notice = { tone: "success" | "error"; text: string; href?: string }

/** Archive directory browser for `/archive`. `initialFolderId` comes from `?folder=`. */
export function ArchiveBrowser({ initialFolderId }: { initialFolderId: string | null }) {
  const session = useCurrentSession()
  const router = useRouter()
  const pathname = usePathname()
  const [tree, setTree] = useState<ArchiveFolderNode[] | null>(null)
  const [folderId, setFolderId] = useState<string | null>(initialFolderId)
  const [files, setFiles] = useState<ArchiveFile[] | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [locateBox, setLocateBox] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    getFolderTree().then(setTree)
  }, [])

  useEffect(() => {
    let cancelled = false
    getFolderDocuments(folderId).then((docs) => {
      if (!cancelled) setFiles(docs)
    })
    return () => {
      cancelled = true
    }
  }, [folderId, reloadKey])

  const folders = useMemo(() => flatten(tree ?? []), [tree])
  const folderById = useMemo(() => new Map(folders.map((f) => [f.id, f])), [folders])
  const visibleFiles = useMemo(
    () => (session ? (files ?? []).filter((f) => canViewDocument(session.user, f)) : []),
    [files, session]
  )
  const canManage = session ? hasAccess(session.user.role, "staff") : false
  const current = folderId ? folderById.get(folderId) : undefined

  function selectFolder(id: string | null) {
    setFolderId(id)
    setSelected(new Set())
    setFiles(null)
    router.replace(id ? `${pathname}?folder=${id}` : pathname, { scroll: false })
  }

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function run(request: Omit<BatchActionRequest, "documentIds">): Promise<boolean> {
    setBusy(true)
    const result = await runBatchAction({ ...request, documentIds: [...selected] })
    setBusy(false)
    if (!result.ok) {
      setNotice({ tone: "error", text: result.error.message })
      return false
    }
    const { action, affected, exportUrl } = result.data
    setNotice({
      tone: "success",
      text: `${humanize(action)}: ${affected} file${affected === 1 ? "" : "s"} updated.`,
      href: exportUrl,
    })
    if (action !== "export") setSelected(new Set())
    setReloadKey((k) => k + 1)
    return true
  }

  if (!tree) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Loading archive…</p>
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <Card size="sm" className="h-fit">
        <CardHeader>
          <CardTitle>Folders</CardTitle>
        </CardHeader>
        <CardContent>
          <FolderTree nodes={tree} selectedId={folderId} onSelect={selectFolder} />
        </CardContent>
      </Card>

      <Card size="sm" className="min-w-0">
        <CardHeader>
          <CardTitle>{current?.name ?? "All files"}</CardTitle>
          <p className="text-xs text-muted-foreground">
            {current?.matterNumber
              ? `${current.matterNumber} · ${current.client}`
              : "Matter / case files in this folder and its sub-folders"}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {canManage ? (
            <BatchActionToolbar
              selectedCount={selected.size}
              folders={folders}
              busy={busy}
              onRun={run}
              onClear={() => setSelected(new Set())}
            />
          ) : (
            <p className="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              Read-only view — batch actions are available to staff.
            </p>
          )}
          {notice && (
            <p
              role="status"
              className={
                notice.tone === "error"
                  ? "rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
                  : "rounded-md bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400"
              }
            >
              {notice.text}
              {notice.href && (
                <>
                  {" "}
                  Export bundle: <code className="break-all">{notice.href}</code>
                </>
              )}
            </p>
          )}
          {files === null ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Loading files…</p>
          ) : (
            <MatterFileTable
              files={visibleFiles}
              selected={selected}
              selectable={canManage}
              folderName={(id) => folderById.get(id)?.name ?? id}
              onToggle={toggle}
              onToggleAll={(checked) =>
                setSelected(checked ? new Set(visibleFiles.map((f) => f.id)) : new Set())
              }
              onLocate={setLocateBox}
            />
          )}
        </CardContent>
      </Card>

      <LocationDialog box={locateBox} onClose={() => setLocateBox(null)} />
    </div>
  )
}
