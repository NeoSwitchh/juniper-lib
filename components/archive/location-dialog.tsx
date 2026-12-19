"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatDate } from "@/lib/format"
import { getPhysicalLocation } from "@/lib/services/archive"
import type { PhysicalLocationRecord } from "@/lib/types/archive"
import type { ServiceResult } from "@/lib/types/common"

/** Physical box/shelf location tracking (mocked box register lookup). */
export function LocationDialog({ box, onClose }: { box: string | null; onClose: () => void }) {
  const [result, setResult] = useState<{
    box: string
    value: ServiceResult<PhysicalLocationRecord>
  } | null>(null)

  useEffect(() => {
    if (!box) return
    let cancelled = false
    getPhysicalLocation(box).then((value) => {
      if (!cancelled) setResult({ box, value })
    })
    return () => {
      cancelled = true
    }
  }, [box])

  const current = result && result.box === box ? result.value : null

  return (
    <Dialog open={box !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Physical location · Box {box}</DialogTitle>
          <DialogDescription>Box register record for the original paper file.</DialogDescription>
        </DialogHeader>
        {!current ? (
          <p className="py-4 text-center text-xs text-muted-foreground">Looking up box…</p>
        ) : !current.ok ? (
          <p className="text-xs text-destructive">{current.error.message}</p>
        ) : (
          <dl className="grid grid-cols-[100px_1fr] gap-y-2 text-xs">
            <dt className="text-muted-foreground">Barcode</dt>
            <dd>
              <code>{current.data.barcode}</code>
            </dd>
            <dt className="text-muted-foreground">Room</dt>
            <dd>{current.data.room}</dd>
            <dt className="text-muted-foreground">Shelf / Box</dt>
            <dd>
              {current.data.shelf} / {current.data.box}
            </dd>
            <dt className="text-muted-foreground">Custodian</dt>
            <dd>{current.data.custodian}</dd>
            <dt className="text-muted-foreground">Last audited</dt>
            <dd>{formatDate(current.data.lastAudited)}</dd>
            <dt className="text-muted-foreground">Status</dt>
            <dd>
              {current.data.checkedOut ? (
                <Badge variant="secondary">Checked out</Badge>
              ) : (
                <Badge>On shelf</Badge>
              )}
            </dd>
          </dl>
        )}
      </DialogContent>
    </Dialog>
  )
}
