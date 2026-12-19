"use client"

import { useEffect, useMemo, useState } from "react"
import { OcrQueueList } from "@/components/documents/ocr-queue-list"
import { OcrReviewPanel } from "@/components/documents/ocr-review-panel"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getOcrQueue, listDocuments, pollOcrQueue } from "@/lib/services/documents"
import type { Document, OcrQueueItem, OcrStatus } from "@/lib/types/document"
import { cn } from "@/lib/utils"

const POLL_MS = 5000

const statusOrder: Record<OcrStatus, number> = {
  needs_review: 0,
  processing: 1,
  pending: 2,
  failed: 3,
  approved: 4,
}

export function OcrReviewWorkspace() {
  const [items, setItems] = useState<OcrQueueItem[] | null>(null)
  const [documents, setDocuments] = useState<Record<string, Document>>({})
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [live, setLive] = useState(true)
  const [lastSync, setLastSync] = useState<Date | null>(null)
  const [notice, setNotice] = useState<{ documentId: string; text: string } | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([getOcrQueue(), listDocuments({ pageSize: 100 })]).then(([queue, docs]) => {
      if (cancelled) return
      setItems(queue)
      setDocuments(Object.fromEntries(docs.items.map((d) => [d.id, d])))
      setLastSync(new Date())
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Real-time OCR status monitoring (mock worker advances on each poll).
  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => {
      pollOcrQueue().then((queue) => {
        setItems(queue)
        setLastSync(new Date())
      })
    }, POLL_MS)
    return () => clearInterval(timer)
  }, [live])

  const sorted = useMemo(
    () => [...(items ?? [])].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]),
    [items]
  )
  const activeId = selectedId ?? sorted[0]?.documentId ?? null
  const selected = sorted.find((i) => i.documentId === activeId)
  const counts = sorted.reduce<Partial<Record<OcrStatus, number>>>((acc, i) => {
    acc[i.status] = (acc[i.status] ?? 0) + 1
    return acc
  }, {})

  function handleUpdated(updated: OcrQueueItem, note: string) {
    setNotice({ documentId: updated.documentId, text: note })
    setItems((current) =>
      current?.map((i) => (i.documentId === updated.documentId ? updated : i)) ?? null
    )
  }

  if (!items) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Loading OCR queue…</p>
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <Card size="sm" className="h-fit">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Queue ({sorted.length})</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLive((v) => !v)}
            aria-pressed={live}
            className="gap-1.5"
          >
            <span
              className={cn(
                "size-2 rounded-full",
                live ? "animate-pulse bg-emerald-500" : "bg-muted-foreground/50"
              )}
            />
            {live ? "Live" : "Paused"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>{counts.needs_review ?? 0} to review</span>
            <span>{(counts.processing ?? 0) + (counts.pending ?? 0)} in progress</span>
            <span>{counts.failed ?? 0} failed</span>
          </div>
          <OcrQueueList
            items={sorted}
            documents={documents}
            selectedId={activeId}
            onSelect={setSelectedId}
          />
          {lastSync && (
            <p className="text-[11px] text-muted-foreground">
              Last sync {lastSync.toLocaleTimeString()}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="min-w-0">
        {selected ? (
          <OcrReviewPanel
            key={`${selected.documentId}-${selected.status}`}
            item={selected}
            document={documents[selected.documentId]}
            notice={notice?.documentId === selected.documentId ? notice.text : undefined}
            onUpdated={handleUpdated}
          />
        ) : (
          <p className="py-16 text-center text-sm text-muted-foreground">Select a document to review.</p>
        )}
      </div>
    </div>
  )
}
