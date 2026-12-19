"use client"

import { useEffect, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Download01Icon, LockIcon, PrinterIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { getSignedDownloadUrl } from "@/lib/services/documents"
import type { SignedUrl } from "@/lib/types/document"

type LinkState =
  | { status: "idle" }
  | { status: "signing" }
  | { status: "ready"; link: SignedUrl }
  | { status: "error"; message: string }

/**
 * Download / Print buttons. Downloads go through a short-lived signed URL
 * (mocked) and every action is reported via `onLogged` for the audit trail.
 */
export function DocumentActions({
  documentId,
  allowed,
  onAction,
}: {
  documentId: string
  allowed: boolean
  onAction: (event: "download" | "print") => void
}) {
  const [state, setState] = useState<LinkState>({ status: "idle" })
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (state.status !== "ready") return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [state.status])

  async function handleDownload() {
    setState({ status: "signing" })
    const result = await getSignedDownloadUrl(documentId)
    if (!result.ok) {
      setState({ status: "error", message: result.error.message })
      return
    }
    setNow(Date.now())
    setState({ status: "ready", link: result.data })
    onAction("download")
  }

  function handlePrint() {
    onAction("print")
    window.print()
  }

  if (!allowed) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <HugeiconsIcon icon={LockIcon} className="size-3.5" />
        View-only access — download and print are disabled for your role.
      </p>
    )
  }

  const secondsLeft =
    state.status === "ready"
      ? Math.max(0, Math.round((new Date(state.link.expiresAt).getTime() - now) / 1000))
      : 0

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex gap-2">
        <Button variant="outline" onClick={handlePrint}>
          <HugeiconsIcon icon={PrinterIcon} data-icon="inline-start" />
          Print
        </Button>
        <Button onClick={handleDownload} disabled={state.status === "signing"}>
          <HugeiconsIcon icon={Download01Icon} data-icon="inline-start" />
          {state.status === "signing" ? "Signing URL…" : "Download"}
        </Button>
      </div>
      {state.status === "ready" && (
        <p className="text-right text-[11px] text-muted-foreground" aria-live="polite">
          {secondsLeft > 0 ? (
            <>
              <a
                href={state.link.url}
                title={state.link.url}
                className="font-medium text-primary hover:underline"
                onClick={(e) => e.preventDefault()}
              >
                Signed link ready
              </a>{" "}
              · expires in {Math.floor(secondsLeft / 60)}:
              {String(secondsLeft % 60).padStart(2, "0")}
            </>
          ) : (
            "Signed link expired — download again to get a new one."
          )}
        </p>
      )}
      {state.status === "error" && (
        <p className="text-[11px] text-destructive">{state.message}</p>
      )}
    </div>
  )
}
