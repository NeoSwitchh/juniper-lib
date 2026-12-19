"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon, Loading03Icon } from "@hugeicons/core-free-icons"
import { BatchMetadataForm } from "@/components/documents/batch-metadata-form"
import { FileDropZone } from "@/components/documents/file-drop-zone"
import { ProgressBar, UploadQueue } from "@/components/documents/upload-queue"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getCategories } from "@/lib/services/admin"
import {
  advanceUploadJob,
  createUploadBatch,
  dispatchToOcrQueue,
  listClients,
  validateUploadFile,
} from "@/lib/services/documents"
import type { Category } from "@/lib/types/admin"
import type {
  BatchUploadMetadata,
  Client,
  QueueDispatchResult,
  UploadFileDescriptor,
  UploadJob,
} from "@/lib/types/document"

const TICK_MS = 450

const extensionMime: Record<string, string> = {
  pdf: "application/pdf",
  tif: "image/tiff",
  tiff: "image/tiff",
  png: "image/png",
}

function describe(file: File): UploadFileDescriptor {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? ""
  return { name: file.name, sizeBytes: file.size, mimeType: file.type || extensionMime[ext] || "" }
}

interface StagedFile {
  id: string
  descriptor: UploadFileDescriptor
}

const emptyMetadata: BatchUploadMetadata = {
  client: "",
  matterNumber: "",
  categoryId: "",
  accessLevel: "internal",
}

let stagedCounter = 0

export function BulkUploader() {
  const [clients, setClients] = useState<Client[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [staged, setStaged] = useState<StagedFile[]>([])
  const [metadata, setMetadata] = useState<BatchUploadMetadata>(emptyMetadata)
  const [jobs, setJobs] = useState<UploadJob[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [dispatch, setDispatch] = useState<QueueDispatchResult | null>(null)
  const dispatchedRef = useRef(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([listClients(), getCategories()]).then(([c, cats]) => {
      if (cancelled) return
      setClients(c)
      setCategories(cats)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const running = jobs?.some((j) => j.state !== "done" && j.state !== "rejected") ?? false

  // Mock upload worker: advance every active job on a timer.
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      setJobs((current) => current?.map(advanceUploadJob) ?? null)
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [running])

  // When the batch settles, hand clean files to the background OCR queue.
  useEffect(() => {
    if (!jobs || running || dispatchedRef.current) return
    dispatchedRef.current = true
    dispatchToOcrQueue(jobs).then((result) => {
      if (result.ok) setDispatch(result.data)
      else setError(result.error.message)
    })
  }, [jobs, running])

  const stagedJobs: UploadJob[] = staged.map((s) => {
    const validation = validateUploadFile(s.descriptor)
    return {
      id: s.id,
      fileName: s.descriptor.name,
      sizeBytes: s.descriptor.sizeBytes,
      progress: 0,
      scanStatus: "pending",
      state: validation ? "rejected" : "queued",
      error: validation ?? undefined,
    }
  })
  const validCount = stagedJobs.filter((j) => j.state === "queued").length
  const metadataComplete = Boolean(metadata.client && metadata.matterNumber.trim() && metadata.categoryId)

  function addFiles(files: File[]) {
    setStaged((current) => [
      ...current,
      ...files.map((file) => ({ id: `staged-${++stagedCounter}`, descriptor: describe(file) })),
    ])
    setError(null)
  }

  async function startUpload() {
    setSubmitting(true)
    setError(null)
    const result = await createUploadBatch(
      staged.map((s) => s.descriptor),
      metadata
    )
    setSubmitting(false)
    if (!result.ok) {
      setError(result.error.message)
      return
    }
    dispatchedRef.current = false
    setDispatch(null)
    setJobs(result.data)
  }

  function reset() {
    setStaged([])
    setJobs(null)
    setDispatch(null)
    setError(null)
    dispatchedRef.current = false
  }

  const overall = jobs
    ? jobs.reduce((sum, j) => sum + (j.state === "rejected" ? 100 : j.state === "done" ? 100 : j.progress * 0.9), 0) /
      Math.max(1, jobs.length)
    : 0
  const locked = jobs !== null

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <Card>
        <CardHeader>
          <CardTitle>Files</CardTitle>
          <CardDescription>
            Files are validated in the browser (PDF/TIFF/PNG, ≤100 MB) and scanned for malware after upload.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropZone onFiles={addFiles} disabled={locked} />

          {jobs && (
            <div className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  {running ? (
                    <HugeiconsIcon icon={Loading03Icon} className="size-3.5 animate-spin" />
                  ) : (
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5 text-emerald-600" />
                  )}
                  {running ? "Uploading batch…" : "Batch complete"}
                </span>
                <span className="text-muted-foreground">{Math.round(overall)}%</span>
              </div>
              <ProgressBar label="Overall batch progress" value={overall} tone={running ? "default" : "success"} />
            </div>
          )}

          <UploadQueue
            jobs={jobs ?? stagedJobs}
            onRemove={locked ? undefined : (id) => setStaged((c) => c.filter((s) => s.id !== id))}
          />
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Batch metadata</CardTitle>
            <CardDescription>Applied to every file in this batch.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <BatchMetadataForm
              value={metadata}
              onChange={setMetadata}
              clients={clients}
              categories={categories}
              disabled={locked}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            {!locked ? (
              <Button
                className="w-full"
                size="lg"
                disabled={submitting || validCount === 0 || !metadataComplete}
                onClick={startUpload}
              >
                {submitting ? "Preparing…" : `Upload ${validCount} file${validCount === 1 ? "" : "s"}`}
              </Button>
            ) : (
              <Button className="w-full" size="lg" variant="outline" disabled={running} onClick={reset}>
                Start a new batch
              </Button>
            )}
            {!locked && staged.length > 0 && validCount < staged.length && (
              <p className="text-xs text-muted-foreground">
                {staged.length - validCount} file(s) failed validation and will be skipped.
              </p>
            )}
          </CardContent>
        </Card>

        {dispatch && (
          <Card>
            <CardHeader>
              <CardTitle>Queued for OCR</CardTitle>
              <CardDescription>
                {dispatch.dispatched} clean file(s) dispatched to the <code>{dispatch.queue}</code> background
                worker.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/documents/ocr-review" className={buttonVariants({ variant: "secondary", size: "sm" })}>
                Open OCR review queue
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
