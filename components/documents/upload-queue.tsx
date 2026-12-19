"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import {
  Cancel01Icon,
  File01Icon,
  Loading03Icon,
  SecurityBlockIcon,
  SecurityCheckIcon,
  Shield01Icon,
} from "@hugeicons/core-free-icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatBytes, humanize } from "@/lib/format"
import type { ScanStatus, UploadJob } from "@/lib/types/document"
import { cn } from "@/lib/utils"

export function ProgressBar({
  value,
  className,
  tone = "default",
  label,
}: {
  value: number
  className?: string
  tone?: "default" | "success" | "danger"
  label?: string
}) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-300",
          tone === "success" && "bg-emerald-500",
          tone === "danger" && "bg-destructive",
          tone === "default" && "bg-primary"
        )}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

const scanStyles: Record<ScanStatus, { icon: typeof Shield01Icon; label: string; className: string }> = {
  pending: { icon: Shield01Icon, label: "Scan pending", className: "text-muted-foreground" },
  scanning: { icon: Loading03Icon, label: "Scanning…", className: "text-amber-600 dark:text-amber-400" },
  clean: { icon: SecurityCheckIcon, label: "Clean", className: "text-emerald-600 dark:text-emerald-400" },
  infected: { icon: SecurityBlockIcon, label: "Infected", className: "text-destructive" },
}

/** Antivirus scan indicator for one file. */
export function ScanIndicator({ status }: { status: ScanStatus }) {
  const style = scanStyles[status]
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium", style.className)}>
      <HugeiconsIcon
        icon={style.icon}
        className={cn("size-3.5", status === "scanning" && "animate-spin")}
      />
      {style.label}
    </span>
  )
}

const stateVariant: Record<UploadJob["state"], "default" | "secondary" | "outline" | "destructive"> = {
  queued: "outline",
  uploading: "secondary",
  scanning: "secondary",
  done: "default",
  rejected: "destructive",
}

/** Per-file upload rows with progress bar, state and antivirus indicator. */
export function UploadQueue({
  jobs,
  onRemove,
}: {
  jobs: UploadJob[]
  onRemove?: (id: string) => void
}) {
  if (jobs.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
        No files selected yet.
      </p>
    )
  }

  return (
    <ul className="divide-y divide-border rounded-lg border border-border">
      {jobs.map((job) => (
        <li key={job.id} className="flex items-center gap-3 px-3 py-2.5">
          <HugeiconsIcon icon={File01Icon} className="size-5 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium" title={job.fileName}>
                {job.fileName}
              </p>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatBytes(job.sizeBytes)}
              </span>
            </div>
            {job.error ? (
              <p className="text-xs text-destructive">{job.error}</p>
            ) : (
              <ProgressBar
                label={`Upload progress for ${job.fileName}`}
                value={job.progress}
                tone={job.state === "done" ? "success" : "default"}
              />
            )}
          </div>
          <div className="flex w-28 shrink-0 flex-col items-end gap-1">
            <Badge variant={stateVariant[job.state]}>{humanize(job.state)}</Badge>
            {job.state !== "queued" && !(job.state === "rejected" && job.scanStatus === "pending") && (
              <ScanIndicator status={job.scanStatus} />
            )}
          </div>
          {onRemove && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${job.fileName}`}
              onClick={() => onRemove(job.id)}
            >
              <HugeiconsIcon icon={Cancel01Icon} />
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
