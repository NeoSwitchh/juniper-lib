import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateTime, humanize } from "@/lib/format"
import type { AuditLogEntry } from "@/lib/types/admin"

/** Compact audit trail for one document (views, downloads, prints, edits). */
export function DocumentAuditWidget({
  entries,
  showFullLogLink,
}: {
  entries: AuditLogEntry[]
  showFullLogLink: boolean
}) {
  return (
    <Card size="sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Activity</CardTitle>
        {showFullLogLink && (
          <Link href="/admin/audit-logs" className="text-xs text-primary hover:underline">
            Full audit log
          </Link>
        )}
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">No activity yet.</p>
        ) : (
          <ul className="space-y-2">
            {entries.map((e) => (
              <li key={e.id} className="flex items-start justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-medium">{e.userName}</p>
                  <p className="text-muted-foreground">{formatDateTime(e.timestamp)}</p>
                </div>
                <Badge variant="outline">{humanize(e.action)}</Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
