import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDateTime, humanize } from "@/lib/format"
import type { AuditAction, AuditLogEntry } from "@/lib/types/admin"

const actionVariant: Partial<Record<AuditAction, "destructive" | "secondary" | "default">> = {
  login_failed: "destructive",
  delete: "destructive",
  permission_change: "secondary",
  upload: "default",
}

/** Read-only audit log table (entries are immutable — no edit controls). */
export function AuditLogTable({ entries }: { entries: AuditLogEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        No audit entries match these filters.
      </p>
    )
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Timestamp</TableHead>
          <TableHead>User</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>Document ID</TableHead>
          <TableHead>IP Address</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((e) => (
          <TableRow key={e.id}>
            <TableCell className="text-xs whitespace-nowrap tabular-nums">
              {formatDateTime(e.timestamp)}
            </TableCell>
            <TableCell>{e.userName}</TableCell>
            <TableCell>
              <Badge variant={actionVariant[e.action] ?? "outline"}>{humanize(e.action)}</Badge>
            </TableCell>
            <TableCell>
              {e.documentId ? (
                <Link href={`/documents/${e.documentId}`} className="text-primary hover:underline">
                  <code className="text-xs">{e.documentId}</code>
                </Link>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </TableCell>
            <TableCell>
              <code className="text-xs">{e.ipAddress}</code>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
