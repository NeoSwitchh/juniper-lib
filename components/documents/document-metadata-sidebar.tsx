import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { Location01Icon } from "@hugeicons/core-free-icons"
import { DocumentStatusBadge } from "@/components/documents/document-status-badge"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatBytes, formatDateTime } from "@/lib/format"
import type { Category } from "@/lib/types/admin"
import type { Document } from "@/lib/types/document"

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-2 py-1.5 text-xs">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  )
}

/** Complete metadata sidebar: core fields, category schema fields and location. */
export function DocumentMetadataSidebar({
  document,
  category,
  inheritedFields = [],
  uploadedByName,
}: {
  document: Document
  category?: Category
  /** Schema fields inherited from the parent category. */
  inheritedFields?: Category["fields"]
  uploadedByName: string
}) {
  const location = document.physicalLocation
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Metadata</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="divide-y divide-border">
          <Row label="Document ID">
            <code className="text-[11px]">{document.id}</code>
          </Row>
          <Row label="Client">{document.client}</Row>
          <Row label="Matter / Case #">{document.matterNumber}</Row>
          <Row label="Category">{category?.name ?? document.categoryId}</Row>
          <Row label="Access level">
            <Badge variant="outline" className="capitalize">
              {document.accessLevel}
            </Badge>
          </Row>
          <Row label="Digitization">
            <DocumentStatusBadge status={document.digitizationStatus} />
          </Row>
          <Row label="OCR">
            <DocumentStatusBadge status={document.ocrStatus} />
          </Row>
          <Row label="File">
            {document.fileType.toUpperCase()} · {formatBytes(document.fileSizeBytes)} ·{" "}
            {document.pageCount} pages
          </Row>
          <Row label="Version">v{document.currentVersion}</Row>
          <Row label="Uploaded">
            {formatDateTime(document.uploadedAt)}
            <span className="block text-muted-foreground">by {uploadedByName}</span>
          </Row>
          <Row label="Updated">{formatDateTime(document.updatedAt)}</Row>
          {[...inheritedFields, ...(category?.fields ?? [])].map((field) => (
            <Row key={field.id} label={field.label}>
              {document.metadata[field.key] ?? <span className="text-muted-foreground">—</span>}
            </Row>
          ))}
          {document.tags.length > 0 && (
            <Row label="Tags">
              <div className="flex flex-wrap gap-1">
                {document.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </Row>
          )}
          <Row label="Physical copy">
            {location ? (
              <Link
                href={`/archive?folder=${document.folderId}`}
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                <HugeiconsIcon icon={Location01Icon} className="size-3" />
                {location.room} · Shelf {location.shelf} · Box {location.box}
              </Link>
            ) : (
              <span className="text-muted-foreground">Digital only</span>
            )}
          </Row>
        </dl>
      </CardContent>
    </Card>
  )
}
