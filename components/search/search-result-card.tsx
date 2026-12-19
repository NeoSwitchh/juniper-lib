import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DocumentStatusBadge } from "@/components/documents/document-status-badge"
import { formatDate } from "@/lib/format"
import type { SearchHit } from "@/lib/types/search"
import { cn } from "@/lib/utils"

/** Glass surface shared by result cards and their loading skeletons. */
export const glassCardClass =
  "bg-white/60 ring-black/10 backdrop-blur-md dark:bg-white/5 dark:ring-white/15"

/** Escapes HTML, then re-enables only the <mark> tags produced by the search service. */
function safeSnippet(snippet: string): string {
  return snippet
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/&lt;mark&gt;/g, "<mark>")
    .replace(/&lt;\/mark&gt;/g, "</mark>")
}

export function SearchResultCard({ hit }: { hit: SearchHit }) {
  const { document } = hit
  return (
    <Card className={cn(glassCardClass, "transition-shadow hover:ring-primary/40 hover:shadow-md")}>
      <CardHeader>
        <CardTitle>
          <Link href={`/documents/${document.id}`} className="hover:underline">
            {document.title}
          </Link>
        </CardTitle>
        <CardDescription>
          {document.client} · {document.matterNumber} ·{" "}
          {formatDate(document.uploadedAt)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <p
          className="line-clamp-3 text-sm text-muted-foreground [&_mark]:rounded-sm [&_mark]:bg-yellow-200 [&_mark]:px-0.5 dark:[&_mark]:bg-yellow-500/40 dark:[&_mark]:text-foreground"
          dangerouslySetInnerHTML={{ __html: safeSnippet(hit.snippet) }}
        />
        <div className="flex flex-wrap gap-1.5">
          <DocumentStatusBadge status={document.digitizationStatus} />
          <DocumentStatusBadge status={document.ocrStatus} />
        </div>
      </CardContent>
    </Card>
  )
}
