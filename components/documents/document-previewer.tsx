"use client"

import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Search01Icon,
  ZoomInAreaIcon,
  ZoomOutAreaIcon,
} from "@hugeicons/core-free-icons"
import { DocumentPage } from "@/components/documents/document-page"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const ZOOM_STEPS = [0.75, 1, 1.25, 1.5, 2]

function countMatches(text: string, terms: string[]): number {
  const haystack = text.toLowerCase()
  return terms
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 1)
    .reduce((sum, term) => sum + haystack.split(term).length - 1, 0)
}

/**
 * High-res page previewer (mocked rendering) with page navigation, zoom and
 * in-document search-term highlighting. `initialQuery` comes from `?q=`.
 */
export function DocumentPreviewer({
  title,
  text,
  pageCount,
  initialQuery = "",
}: {
  title: string
  text: string
  pageCount: number
  initialQuery?: string
}) {
  const [page, setPage] = useState(1)
  const [zoomIndex, setZoomIndex] = useState(1)
  const [query, setQuery] = useState(initialQuery)
  const terms = query.split(/\s+/).filter(Boolean)
  // Only page 1 carries the mocked OCR text layer.
  const pageText = page === 1 ? text : ""
  const matches = countMatches(`${title}\n${text}`, terms)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-2">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} />
          </Button>
          <span className="min-w-20 text-center text-xs tabular-nums">
            Page {page} / {pageCount}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Next page"
            disabled={page >= pageCount}
            onClick={() => setPage((p) => p + 1)}
          >
            <HugeiconsIcon icon={ArrowRight01Icon} />
          </Button>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Zoom out"
            disabled={zoomIndex === 0}
            onClick={() => setZoomIndex((z) => z - 1)}
          >
            <HugeiconsIcon icon={ZoomOutAreaIcon} />
          </Button>
          <span className="w-10 text-center text-xs tabular-nums">
            {Math.round(ZOOM_STEPS[zoomIndex] * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Zoom in"
            disabled={zoomIndex === ZOOM_STEPS.length - 1}
            onClick={() => setZoomIndex((z) => z + 1)}
          >
            <HugeiconsIcon icon={ZoomInAreaIcon} />
          </Button>
        </div>
        <div className="relative ml-auto w-full sm:w-64">
          <HugeiconsIcon
            icon={Search01Icon}
            className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find in document…"
            aria-label="Find in document"
            className="pl-7"
          />
        </div>
        {terms.length > 0 && (
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {matches} match{matches === 1 ? "" : "es"}
          </span>
        )}
      </div>
      <DocumentPage
        title={title}
        text={pageText}
        terms={terms}
        page={page}
        pageCount={pageCount}
        zoom={ZOOM_STEPS[zoomIndex]}
        className="max-h-[75vh]"
      />
    </div>
  )
}
