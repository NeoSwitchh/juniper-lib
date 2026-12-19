"use client"

import { useState } from "react"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert02Icon, CheckmarkCircle02Icon, Loading03Icon, RefreshIcon } from "@hugeicons/core-free-icons"
import { DocumentPage } from "@/components/documents/document-page"
import { DocumentStatusBadge } from "@/components/documents/document-status-badge"
import { EntityTagList } from "@/components/documents/entity-tag-list"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { approveOcr, rerunOcr } from "@/lib/services/documents"
import type { Document, OcrQueueItem } from "@/lib/types/document"

/**
 * Side-by-side QC view: original scan vs. extracted text with a correction
 * editor and entity tags. Remount (via `key`) when the job changes.
 */
export function OcrReviewPanel({
  item,
  document,
  notice,
  onUpdated,
}: {
  item: OcrQueueItem
  document: Document | undefined
  /** Message carried over from the previous state of this job. */
  notice?: string
  onUpdated: (item: OcrQueueItem, notice: string) => void
}) {
  const [text, setText] = useState(item.extractedText)
  const [entities, setEntities] = useState(item.entities)
  const [pending, setPending] = useState<"approve" | "rerun" | null>(null)
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(
    notice ? { tone: "ok", text: notice } : null
  )

  const reviewable = item.status === "needs_review"
  const busy = item.status === "pending" || item.status === "processing"
  const edited = text !== item.extractedText || entities !== item.entities
  const title = document?.title ?? item.documentId

  async function approve() {
    setPending("approve")
    const result = await approveOcr(item.documentId, text, entities)
    setPending(null)
    if (result.ok) onUpdated(result.data, "Approved — the document is now searchable and archived.")
    else setMessage({ tone: "error", text: result.error.message })
  }

  async function rerun() {
    setPending("rerun")
    const result = await rerunOcr(item.documentId)
    setPending(null)
    if (result.ok) onUpdated(result.data, "Re-queued for OCR processing.")
    else setMessage({ tone: "error", text: result.error.message })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-lg font-semibold">{title}</h2>
            <DocumentStatusBadge status={item.status} />
          </div>
          <p className="text-xs text-muted-foreground">
            {document?.client} · {document?.matterNumber} ·{" "}
            <Link href={`/documents/${item.documentId}`} className="underline underline-offset-2">
              Open document
            </Link>
            {item.confidence > 0 && <> · OCR confidence {(item.confidence * 100).toFixed(0)}%</>}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="lg"
            disabled={busy || pending !== null || item.status === "approved"}
            onClick={rerun}
          >
            <HugeiconsIcon icon={RefreshIcon} data-icon="inline-start" />
            Re-run OCR
          </Button>
          <Button size="lg" disabled={!reviewable || pending !== null} onClick={approve}>
            <HugeiconsIcon icon={CheckmarkCircle02Icon} data-icon="inline-start" />
            {pending === "approve" ? "Approving…" : edited ? "Save & approve" : "Approve"}
          </Button>
        </div>
      </div>

      {message && (
        <p className={message.tone === "ok" ? "text-sm text-emerald-600 dark:text-emerald-400" : "text-sm text-destructive"}>
          {message.text}
        </p>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <Card size="sm">
          <CardHeader>
            <CardTitle>Original scan</CardTitle>
          </CardHeader>
          <CardContent>
            <DocumentPage
              variant="scan"
              title={title}
              text={item.extractedText}
              pageCount={document?.pageCount ?? 1}
              className="max-h-[560px]"
            />
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardTitle>Extracted text</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {busy ? (
              <div className="flex h-[420px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border text-sm text-muted-foreground">
                <HugeiconsIcon icon={Loading03Icon} className="size-6 animate-spin" />
                {item.status === "pending" ? "Waiting for an OCR worker…" : "OCR in progress…"}
              </div>
            ) : item.status === "failed" ? (
              <div className="flex h-[420px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-destructive/40 text-sm text-destructive">
                <HugeiconsIcon icon={Alert02Icon} className="size-6" />
                OCR failed (low image quality). Re-run or rescan the original.
              </div>
            ) : (
              <>
                <Label htmlFor="ocr-text" className="sr-only">
                  Text correction editor
                </Label>
                <Textarea
                  id="ocr-text"
                  value={text}
                  readOnly={!reviewable}
                  onChange={(e) => setText(e.target.value)}
                  className="h-[420px] resize-none font-mono text-xs leading-relaxed"
                />
                <p className="text-xs text-muted-foreground">
                  {text.trim().split(/\s+/).filter(Boolean).length} words
                  {edited && " · unsaved corrections"}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card size="sm">
        <CardHeader>
          <CardTitle>Auto-detected entities</CardTitle>
        </CardHeader>
        <CardContent>
          <EntityTagList entities={entities} onChange={setEntities} readOnly={!reviewable} />
        </CardContent>
      </Card>
    </div>
  )
}
