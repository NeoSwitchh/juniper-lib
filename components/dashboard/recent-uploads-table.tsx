import { DocumentStatusBadge } from "@/components/documents/document-status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatBytes, formatDateTime } from "@/lib/format"
import type { RecentUpload } from "@/lib/types/dashboard"

export function RecentUploadsTable({
  uploads,
}: {
  uploads: RecentUpload[] | null
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Document</TableHead>
          <TableHead className="hidden md:table-cell">Category</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden lg:table-cell">Uploaded by</TableHead>
          <TableHead className="text-right">Uploaded</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody aria-busy={uploads === null}>
        {uploads === null ? (
          Array.from({ length: 5 }, (_, i) => (
            <TableRow key={i}>
              {Array.from({ length: 5 }, (_, j) => (
                <TableCell
                  key={j}
                  className={
                    j === 1
                      ? "hidden md:table-cell"
                      : j === 3
                        ? "hidden lg:table-cell"
                        : undefined
                  }
                >
                  <div className="h-3 w-full max-w-32 animate-pulse rounded bg-muted" />
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : uploads.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={5}
              className="py-10 text-center text-muted-foreground"
            >
              No documents have been uploaded yet.
            </TableCell>
          </TableRow>
        ) : (
          uploads.map((upload) => (
            <TableRow key={upload.id}>
              <TableCell className="max-w-72 whitespace-normal">
                <p className="truncate font-medium" title={upload.title}>
                  {upload.title}
                </p>
                <p className="truncate text-muted-foreground">
                  {upload.client} · {upload.matterNumber} ·{" "}
                  {upload.fileType.toUpperCase()},{" "}
                  {upload.fileSizeBytes > 0
                    ? formatBytes(upload.fileSizeBytes)
                    : "no scan"}
                </p>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {upload.categoryName}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  <DocumentStatusBadge status={upload.digitizationStatus} />
                  <DocumentStatusBadge status={upload.ocrStatus} />
                </div>
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                {upload.uploadedByName}
              </TableCell>
              <TableCell className="text-right text-muted-foreground">
                {formatDateTime(upload.uploadedAt)}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}
