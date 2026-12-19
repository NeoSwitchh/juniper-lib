"use client"

import { Fragment } from "react"
import { cn } from "@/lib/utils"

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** Wraps every occurrence of the search terms in <mark>. */
export function HighlightedText({ text, terms }: { text: string; terms: string[] }) {
  const words = terms.map((t) => t.trim()).filter((t) => t.length > 1)
  if (words.length === 0) return <>{text}</>
  const pattern = new RegExp(`(${words.map(escapeRegExp).join("|")})`, "gi")
  return (
    <>
      {text.split(pattern).map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-sm bg-yellow-300/80 px-0.5 text-black dark:bg-yellow-400/70">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  )
}

/**
 * Mocked high-res page render. A real implementation would draw the PDF/TIFF
 * on a canvas (pdf.js) — here the OCR text is laid out on a paper sheet.
 */
export function DocumentPage({
  title,
  text,
  terms = [],
  page = 1,
  pageCount = 1,
  zoom = 1,
  variant = "render",
  className,
}: {
  title: string
  text: string
  terms?: string[]
  page?: number
  pageCount?: number
  zoom?: number
  /** "scan" imitates a raw scanner image (grain, tilt, serif type). */
  variant?: "render" | "scan"
  className?: string
}) {
  const body =
    text ||
    "No text layer available for this page. The original image is shown as captured by the scanner."

  return (
    <div className={cn("overflow-auto rounded-lg bg-muted/60 p-4 dark:bg-neutral-900", className)}>
      <div
        className="mx-auto transition-[width,max-width]"
        style={{ width: `${100 * zoom}%`, maxWidth: `${Math.round(520 * zoom)}px` }}
      >
        <div
          className={cn(
            "@container relative aspect-[1/1.414] w-full overflow-hidden rounded-sm bg-white p-[8%] text-neutral-900 shadow-lg ring-1 ring-black/5",
            variant === "scan" && "rotate-[-0.6deg] bg-[#f6f3ea] font-serif grayscale-[30%] contrast-[1.05]"
          )}
        >
          {variant === "scan" && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-multiply"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 30%, #000 0.5px, transparent 1px), radial-gradient(circle at 70% 60%, #000 0.5px, transparent 1px)",
                backgroundSize: "7px 7px, 11px 11px",
              }}
            />
          )}
          <p className="mb-[6%] text-center text-[3.4cqw] font-bold tracking-wide uppercase">
            <HighlightedText text={title} terms={terms} />
          </p>
          <div className="space-y-2 text-[2.2cqw] leading-relaxed whitespace-pre-line">
            <HighlightedText text={body} terms={terms} />
          </div>
          <div className="mt-[6%] space-y-1.5" aria-hidden>
            {Array.from({ length: 9 }, (_, i) => (
              <div
                key={i}
                className="h-[0.45em] rounded-full bg-neutral-300/70"
                style={{ width: `${70 + ((i * 37 + page * 13) % 30)}%` }}
              />
            ))}
          </div>
          <p className="absolute right-[8%] bottom-[4%] text-[1.7cqw] text-neutral-500">
            Page {page} of {pageCount}
          </p>
        </div>
      </div>
    </div>
  )
}
