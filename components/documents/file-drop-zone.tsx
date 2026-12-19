"use client"

import { useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { CloudUploadIcon } from "@hugeicons/core-free-icons"
import { MAX_UPLOAD_BYTES } from "@/lib/services/documents"
import { formatBytes } from "@/lib/format"
import { cn } from "@/lib/utils"

const ACCEPT = ".pdf,.tif,.tiff,.png,application/pdf,image/tiff,image/png"

/** Drag-and-drop multi-file zone (also clickable / keyboard accessible). */
export function FileDropZone({
  onFiles,
  disabled,
}: {
  onFiles: (files: File[]) => void
  disabled?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  function handleFiles(list: FileList | null) {
    if (!list || list.length === 0 || disabled) return
    onFiles(Array.from(list))
  }

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label="Upload files: drop files here or press Enter to browse"
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !disabled) {
          e.preventDefault()
          inputRef.current?.click()
        }
      }}
      onDragOver={(e) => {
        e.preventDefault()
        if (!disabled) setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        handleFiles(e.dataTransfer.files)
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 px-6 py-12 text-center transition-colors outline-none",
        "hover:border-primary/60 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/40",
        dragging && "border-primary bg-primary/5",
        disabled && "pointer-events-none opacity-50"
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-background shadow-sm ring-1 ring-border">
        <HugeiconsIcon icon={CloudUploadIcon} className="size-6 text-primary" />
      </div>
      <div>
        <p className="text-sm font-medium">
          {dragging ? "Release to add files" : "Drag & drop files here, or click to browse"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          PDF, TIFF or PNG · up to {formatBytes(MAX_UPLOAD_BYTES, 0)} per file · multiple files allowed
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files)
          e.target.value = ""
        }}
      />
    </div>
  )
}
