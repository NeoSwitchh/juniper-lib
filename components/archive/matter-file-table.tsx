"use client"

import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { Location01Icon } from "@hugeicons/core-free-icons"
import { DocumentStatusBadge } from "@/components/documents/document-status-badge"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate } from "@/lib/format"
import type { ArchiveFile } from "@/lib/types/archive"

/** Matter/case file list with row selection for batch actions. */
export function MatterFileTable({
  files,
  selected,
  selectable,
  folderName,
  onToggle,
  onToggleAll,
  onLocate,
}: {
  files: ArchiveFile[]
  selected: Set<string>
  selectable: boolean
  folderName: (folderId: string) => string
  onToggle: (id: string) => void
  onToggleAll: (checked: boolean) => void
  onLocate: (box: string) => void
}) {
  if (files.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">No files in this folder.</p>
    )
  }
  const allSelected = files.every((f) => selected.has(f.id))

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {selectable && (
            <TableHead className="w-8">
              <Checkbox
                checked={allSelected}
                onCheckedChange={(checked) => onToggleAll(checked === true)}
                aria-label="Select all files"
              />
            </TableHead>
          )}
          <TableHead>Document</TableHead>
          <TableHead>Matter / Case #</TableHead>
          <TableHead>Access</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Physical location</TableHead>
          <TableHead className="text-right">Uploaded</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {files.map((file) => (
          <TableRow key={file.id} data-state={selected.has(file.id) ? "selected" : undefined}>
            {selectable && (
              <TableCell>
                <Checkbox
                  checked={selected.has(file.id)}
                  onCheckedChange={() => onToggle(file.id)}
                  aria-label={`Select ${file.title}`}
                />
              </TableCell>
            )}
            <TableCell className="max-w-72">
              <Link
                href={`/documents/${file.id}`}
                className="block truncate font-medium hover:underline"
              >
                {file.title}
              </Link>
              <span className="text-[11px] text-muted-foreground">{folderName(file.folderId)}</span>
            </TableCell>
            <TableCell className="tabular-nums">{file.matterNumber}</TableCell>
            <TableCell>
              <Badge variant="outline" className="capitalize">
                {file.accessLevel}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {file.archived ? (
                  <Badge variant="secondary">Archived</Badge>
                ) : (
                  <DocumentStatusBadge status={file.digitizationStatus} />
                )}
              </div>
            </TableCell>
            <TableCell>
              {file.physicalLocation ? (
                <button
                  type="button"
                  onClick={() => onLocate(file.physicalLocation!.box)}
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <HugeiconsIcon icon={Location01Icon} className="size-3" />
                  Box {file.physicalLocation.box} · {file.physicalLocation.shelf}
                </button>
              ) : (
                <span className="text-xs text-muted-foreground">Digital only</span>
              )}
            </TableCell>
            <TableCell className="text-right text-xs text-muted-foreground">
              {formatDate(file.uploadedAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
