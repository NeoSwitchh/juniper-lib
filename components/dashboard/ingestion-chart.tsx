import type { IngestionActivityPoint } from "@/lib/types/dashboard"

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
})

function formatDay(date: string): string {
  return dayFormat.format(new Date(`${date}T00:00:00Z`))
}

const CHART_HEIGHT = "h-48"

/**
 * Dependency-free grouped bar chart of uploads vs OCR completions per day.
 * Colours come from the theme's chart tokens, so it adapts to light/dark.
 */
export function IngestionChart({
  data,
}: {
  data: IngestionActivityPoint[] | null
}) {
  if (data === null) {
    return (
      <div className={`flex ${CHART_HEIGHT} items-end gap-2`} aria-busy="true">
        {Array.from({ length: 14 }, (_, i) => (
          <div
            key={i}
            className="flex-1 animate-pulse rounded-t bg-muted"
            style={{ height: `${30 + ((i * 37) % 60)}%` }}
          />
        ))}
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div
        className={`flex ${CHART_HEIGHT} items-center justify-center text-sm text-muted-foreground`}
      >
        No ingestion activity in this period.
      </div>
    )
  }

  const max = Math.max(
    1,
    ...data.map((d) => Math.max(d.uploaded, d.ocrCompleted))
  )
  const totalUploaded = data.reduce((sum, d) => sum + d.uploaded, 0)
  const totalOcr = data.reduce((sum, d) => sum + d.ocrCompleted, 0)
  const labelEvery = data.length > 10 ? 2 : 1

  return (
    <figure className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-chart-1" /> Uploaded (
          {totalUploaded})
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-chart-3" /> OCR completed (
          {totalOcr})
        </span>
      </div>

      <div className="relative">
        {/* Gridlines */}
        <div
          className={`pointer-events-none absolute inset-0 flex ${CHART_HEIGHT} flex-col justify-between`}
        >
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="border-t border-dashed border-border" />
          ))}
        </div>

        <ul
          className={`relative flex ${CHART_HEIGHT} items-end gap-1 sm:gap-2`}
        >
          {data.map((point) => (
            <li
              key={point.date}
              className="group relative flex h-full flex-1 items-end justify-center gap-0.5"
              title={`${formatDay(point.date)}: ${point.uploaded} uploaded, ${point.ocrCompleted} OCR completed`}
            >
              <span
                className="w-full max-w-3 rounded-t-sm bg-chart-1 transition-opacity group-hover:opacity-80"
                style={{ height: `${(point.uploaded / max) * 100}%` }}
              />
              <span
                className="w-full max-w-3 rounded-t-sm bg-chart-3 transition-opacity group-hover:opacity-80"
                style={{ height: `${(point.ocrCompleted / max) * 100}%` }}
              />
              <span className="pointer-events-none absolute -top-7 z-10 hidden rounded bg-popover px-1.5 py-0.5 whitespace-nowrap text-popover-foreground shadow ring-1 ring-foreground/10 group-hover:block">
                {point.uploaded} / {point.ocrCompleted}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-1 flex gap-1 sm:gap-2">
          {data.map((point, i) => (
            <span
              key={point.date}
              className="flex-1 text-center text-[10px] text-muted-foreground"
            >
              {(data.length - 1 - i) % labelEvery === 0
                ? formatDay(point.date)
                : ""}
            </span>
          ))}
        </div>
      </div>

      <figcaption className="sr-only">
        Daily documents uploaded versus OCR completed from{" "}
        {formatDay(data[0].date)} to {formatDay(data[data.length - 1].date)}.
      </figcaption>
    </figure>
  )
}
