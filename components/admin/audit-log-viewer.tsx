"use client"

import { useEffect, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, ArrowRight01Icon, Csv01Icon } from "@hugeicons/core-free-icons"
import { AuditLogFilterBar } from "@/components/admin/audit-log-filter-bar"
import { AuditLogTable } from "@/components/admin/audit-log-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { exportAuditLogs, getAuditLogs, listUsers } from "@/lib/services/admin"
import type { AuditLogEntry, AuditLogFilters } from "@/lib/types/admin"
import type { User } from "@/lib/types/auth"
import type { Paginated } from "@/lib/types/common"

const PAGE_SIZE = 10

function downloadCsv(csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

/** System audit log & compliance viewer for `/admin/audit-logs`. */
export function AuditLogViewer() {
  const [filters, setFilters] = useState<AuditLogFilters>({})
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<Paginated<AuditLogEntry> | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    listUsers().then(setUsers)
  }, [])

  useEffect(() => {
    let cancelled = false
    getAuditLogs(filters, { page, pageSize: PAGE_SIZE }).then((r) => {
      if (!cancelled) setResult(r)
    })
    return () => {
      cancelled = true
    }
  }, [filters, page])

  function changeFilters(next: AuditLogFilters) {
    setFilters(next)
    setPage(1)
  }

  async function handleExport() {
    setExporting(true)
    downloadCsv(await exportAuditLogs(filters))
    setExporting(false)
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle>Audit trail</CardTitle>
          <p className="text-xs text-muted-foreground">
            Immutable, append-only record of security and document events.
          </p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={exporting || !result?.total}>
          <HugeiconsIcon icon={Csv01Icon} data-icon="inline-start" />
          {exporting ? "Exporting…" : "Export CSV"}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <AuditLogFilterBar filters={filters} users={users} onChange={changeFilters} />
        {result === null ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Loading audit log…</p>
        ) : (
          <>
            <AuditLogTable entries={result.items} />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {result.total} entr{result.total === 1 ? "y" : "ies"} · page {result.page} of{" "}
                {result.totalPages}
              </span>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Previous page"
                  disabled={result.page <= 1}
                  onClick={() => setPage(result.page - 1)}
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} />
                </Button>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Next page"
                  disabled={result.page >= result.totalPages}
                  onClick={() => setPage(result.page + 1)}
                >
                  <HugeiconsIcon icon={ArrowRight01Icon} />
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
