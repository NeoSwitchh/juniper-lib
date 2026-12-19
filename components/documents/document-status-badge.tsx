import { Badge } from "@/components/ui/badge"
import { humanize } from "@/lib/format"
import type { DigitizationStatus, OcrStatus } from "@/lib/types/document"

const variants: Record<
  DigitizationStatus | OcrStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  digitized: "default",
  physical: "outline",
  in_progress: "secondary",
  pending: "outline",
  processing: "secondary",
  needs_review: "secondary",
  approved: "default",
  failed: "destructive",
}

export function DocumentStatusBadge({
  status,
}: {
  status: DigitizationStatus | OcrStatus
}) {
  return <Badge variant={variants[status]}>{humanize(status)}</Badge>
}
