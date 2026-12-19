"use client"

import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Archive02Icon,
  FileExportIcon,
  Move01Icon,
  UserLock01Icon,
} from "@hugeicons/core-free-icons"
import { OptionSelect } from "@/components/layout/option-select"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { documentAccessLevels } from "@/lib/data/access-levels"
import type { ArchiveFolder, BatchActionRequest } from "@/lib/types/archive"
import type { DocumentAccessLevel } from "@/lib/types/document"

type DialogKind = "move" | "change_permissions" | null

/** Batch action toolbar: Move, Archive, Export, Change Permissions. */
export function BatchActionToolbar({
  selectedCount,
  folders,
  busy,
  onRun,
  onClear,
}: {
  selectedCount: number
  folders: ArchiveFolder[]
  busy: boolean
  onRun: (request: Omit<BatchActionRequest, "documentIds">) => Promise<boolean>
  onClear: () => void
}) {
  const [dialog, setDialog] = useState<DialogKind>(null)
  const [target, setTarget] = useState("")
  const [level, setLevel] = useState<DocumentAccessLevel | "">("")
  const disabled = selectedCount === 0 || busy
  const matterFolders = folders.filter((f) => f.matterNumber)

  async function confirm() {
    const done =
      dialog === "move"
        ? await onRun({ action: "move", targetFolderId: target })
        : await onRun({ action: "change_permissions", accessLevel: level || undefined })
    if (done) setDialog(null)
  }

  return (
    <div
      role="toolbar"
      aria-label="Batch actions"
      className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/40 p-2"
    >
      <span className="px-1 text-xs text-muted-foreground" aria-live="polite">
        {selectedCount} selected
      </span>
      <Button variant="outline" size="sm" disabled={disabled} onClick={() => setDialog("move")}>
        <HugeiconsIcon icon={Move01Icon} data-icon="inline-start" />
        Move
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => onRun({ action: "archive" })}
      >
        <HugeiconsIcon icon={Archive02Icon} data-icon="inline-start" />
        Archive
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => onRun({ action: "export" })}
      >
        <HugeiconsIcon icon={FileExportIcon} data-icon="inline-start" />
        Export
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => setDialog("change_permissions")}
      >
        <HugeiconsIcon icon={UserLock01Icon} data-icon="inline-start" />
        Change Permissions
      </Button>
      {selectedCount > 0 && (
        <Button variant="ghost" size="sm" onClick={onClear} className="ml-auto">
          Clear selection
        </Button>
      )}

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialog === "move" ? "Move files" : "Change permissions"}
            </DialogTitle>
            <DialogDescription>
              Applies to {selectedCount} selected file{selectedCount === 1 ? "" : "s"}.
            </DialogDescription>
          </DialogHeader>
          {dialog === "move" ? (
            <div className="space-y-1.5">
              <Label htmlFor="batch-target">Destination matter folder</Label>
              <OptionSelect
                id="batch-target"
                value={target}
                onChange={setTarget}
                placeholder="Choose a folder…"
                options={matterFolders.map((f) => ({
                  value: f.id,
                  label: `${f.matterNumber} — ${f.name}`,
                }))}
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="batch-level">New access level</Label>
              <OptionSelect
                id="batch-level"
                value={level}
                onChange={setLevel}
                placeholder="Choose an access level…"
                options={documentAccessLevels.map((l) => ({ value: l.value, label: l.label }))}
              />
              {level && (
                <p className="text-[11px] text-muted-foreground">
                  {documentAccessLevels.find((l) => l.value === level)?.description}
                </p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button
              onClick={confirm}
              disabled={busy || (dialog === "move" ? !target : !level)}
            >
              {busy ? "Applying…" : "Apply"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
