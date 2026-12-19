import { Badge } from "@/components/ui/badge"
import { formatDateTime } from "@/lib/format"
import type { DocumentVersion } from "@/lib/types/document"

/** Version history timeline (newest first). */
export function VersionHistory({
  versions,
  currentVersion,
  nameFor,
}: {
  versions: DocumentVersion[]
  currentVersion: number
  nameFor: (userId: string) => string
}) {
  if (versions.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No version history recorded.</p>
  }
  return (
    <ol className="relative space-y-4 border-l border-border pl-5">
      {versions.map((v) => (
        <li key={v.version} className="relative">
          <span className="absolute top-1 -left-[25px] size-2.5 rounded-full border-2 border-background bg-primary" />
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">Version {v.version}</span>
            {v.version === currentVersion && <Badge>Current</Badge>}
          </div>
          <p className="text-sm">{v.note}</p>
          <p className="text-xs text-muted-foreground">
            {nameFor(v.createdBy)} · {formatDateTime(v.createdAt)}
          </p>
        </li>
      ))}
    </ol>
  )
}
