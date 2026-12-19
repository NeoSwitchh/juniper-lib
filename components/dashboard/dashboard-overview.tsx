"use client"

import { useEffect, useState } from "react"
import { IngestionChart } from "@/components/dashboard/ingestion-chart"
import { QuickSearch } from "@/components/dashboard/quick-search"
import { RecentUploadsTable } from "@/components/dashboard/recent-uploads-table"
import { StatCards, StatCardsSkeleton } from "@/components/dashboard/stat-cards"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  getDashboardStats,
  getIngestionActivity,
  getRecentUploadRows,
} from "@/lib/services/dashboard"
import type {
  DashboardStats,
  IngestionActivityPoint,
  RecentUpload,
} from "@/lib/types/dashboard"

const ACTIVITY_DAYS = 14
const RECENT_LIMIT = 5

/** Executive dashboard body. Each widget loads independently from the mocked services. */
export function DashboardOverview() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [activity, setActivity] = useState<IngestionActivityPoint[] | null>(
    null
  )
  const [uploads, setUploads] = useState<RecentUpload[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const onError = () =>
      !cancelled && setError("Some dashboard data could not be loaded.")
    getDashboardStats()
      .then((data) => !cancelled && setStats(data))
      .catch(onError)
    getIngestionActivity(ACTIVITY_DAYS)
      .then((data) => !cancelled && setActivity(data))
      .catch(onError)
    getRecentUploadRows(RECENT_LIMIT)
      .then((data) => !cancelled && setUploads(data))
      .catch(onError)
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Executive Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Archive health, digitization progress and recent ingestion at a
            glance.
          </p>
        </div>
        <QuickSearch />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      {stats ? <StatCards stats={stats} /> : <StatCardsSkeleton />}

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Ingestion Activity</CardTitle>
            <CardDescription>
              Uploads vs OCR completions, last {ACTIVITY_DAYS} days
            </CardDescription>
          </CardHeader>
          <CardContent>
            <IngestionChart data={activity} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Uploads</CardTitle>
            <CardDescription>
              The {RECENT_LIMIT} most recently ingested documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RecentUploadsTable uploads={uploads} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
