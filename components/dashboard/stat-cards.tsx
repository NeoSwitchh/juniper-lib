import { HugeiconsIcon } from "@hugeicons/react"
import {
  DatabaseIcon,
  Files01Icon,
  FileScanIcon,
  ScanIcon,
} from "@hugeicons/core-free-icons"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatBytes } from "@/lib/format"
import type { DashboardStats } from "@/lib/types/dashboard"

const numberFormat = new Intl.NumberFormat("en-US")

function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0
}

function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
    >
      <div
        className="h-full rounded-full bg-primary"
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

function StatCard({
  title,
  icon,
  value,
  children,
}: {
  title: string
  icon: typeof Files01Icon
  value: string
  children?: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader className="grid-cols-[1fr_auto]">
        <CardTitle className="text-muted-foreground">{title}</CardTitle>
        <HugeiconsIcon icon={icon} className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
        {children}
      </CardContent>
    </Card>
  )
}

export function StatCards({ stats }: { stats: DashboardStats }) {
  const digitizedPct = percent(stats.digitized, stats.totalDocuments)
  const storagePct = percent(stats.storageUsedBytes, stats.storageQuotaBytes)

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Docs"
        icon={Files01Icon}
        value={numberFormat.format(stats.totalDocuments)}
      >
        <p className="text-muted-foreground">Across all clients and matters</p>
      </StatCard>

      <StatCard
        title="Digitized vs Physical"
        icon={ScanIcon}
        value={`${digitizedPct}% digitized`}
      >
        <ProgressBar value={digitizedPct} label="Digitized share" />
        <p className="text-muted-foreground">
          {numberFormat.format(stats.digitized)} digitized ·{" "}
          {numberFormat.format(stats.physical)} physical
        </p>
      </StatCard>

      <StatCard
        title="Pending OCR"
        icon={FileScanIcon}
        value={numberFormat.format(stats.pendingOcr)}
      >
        <p className="text-muted-foreground">
          Awaiting text extraction or review
        </p>
      </StatCard>

      <StatCard
        title="Storage Used"
        icon={DatabaseIcon}
        value={formatBytes(stats.storageUsedBytes)}
      >
        <ProgressBar value={storagePct} label="Storage used" />
        <p className="text-muted-foreground">
          {storagePct}% of {formatBytes(stats.storageQuotaBytes, 0)} quota
        </p>
      </StatCard>
    </div>
  )
}

export function StatCardsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
      {Array.from({ length: 4 }, (_, i) => (
        <Card key={i}>
          <CardContent className="space-y-3">
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            <div className="h-7 w-32 animate-pulse rounded bg-muted" />
            <div className="h-3 w-40 animate-pulse rounded bg-muted" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
