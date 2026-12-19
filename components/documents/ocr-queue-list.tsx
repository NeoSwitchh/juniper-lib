"use client"

import { DocumentStatusBadge } from "@/components/documents/document-status-badge"
import { formatDateTime } from "@/lib/format"
import type { Document, OcrQueueItem } from "@/lib/types/document"
import { cn } from "@/lib/utils"

/** Pending OCR queue list; selecting an item opens it in the review panel. */
export function OcrQueueList({
  items,
  documents,
  selectedId,
  onSelect,
}: {
  items: OcrQueueItem[]
  documents: Record<string, Document>
  selectedId: string | null
  onSelect: (documentId: string) => void
}) {
  if (items.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">The OCR queue is empty.</p>
  }

  return (
    <ul className="space-y-1.5" aria-label="OCR queue">
      {items.map((item) => {
        const doc = documents[item.documentId]
        const active = item.documentId === selectedId
        return (
          <li key={item.documentId}>
            <button
              type="button"
              onClick={() => onSelect(item.documentId)}
              aria-current={active}
              className={cn(
                "w-full rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors hover:bg-muted",
                active && "border-border bg-muted"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="line-clamp-2 text-sm font-medium">{doc?.title ?? item.documentId}</p>
                <DocumentStatusBadge status={item.status} />
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                <span>{doc?.matterNumber}</span>
                <span>{formatDateTime(item.queuedAt)}</span>
              </div>
              {item.confidence > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Confidence {(item.confidence * 100).toFixed(0)}%
                </p>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
