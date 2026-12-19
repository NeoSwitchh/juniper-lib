"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { OptionSelect } from "@/components/layout/option-select"
import { documentAccessLevels } from "@/lib/data/access-levels"
import type { Category } from "@/lib/types/admin"
import type { BatchUploadMetadata, Client, DocumentAccessLevel } from "@/lib/types/document"

/** Batch metadata applied to every file in the upload batch. */
export function BatchMetadataForm({
  value,
  onChange,
  clients,
  categories,
  disabled,
}: {
  value: BatchUploadMetadata
  onChange: (value: BatchUploadMetadata) => void
  clients: Client[]
  categories: Category[]
  disabled?: boolean
}) {
  const accessHint = documentAccessLevels.find((l) => l.value === value.accessLevel)?.description

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="batch-client">Client *</Label>
        <OptionSelect
          id="batch-client"
          value={value.client}
          placeholder="Select client"
          disabled={disabled}
          options={clients.map((c) => ({ value: c.name, label: c.name }))}
          onChange={(client) => onChange({ ...value, client })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="batch-matter">Matter / Case # *</Label>
        <Input
          id="batch-matter"
          placeholder="e.g. LIT-2026-014"
          value={value.matterNumber}
          disabled={disabled}
          onChange={(e) => onChange({ ...value, matterNumber: e.target.value.toUpperCase() })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="batch-category">Category *</Label>
        <OptionSelect
          id="batch-category"
          value={value.categoryId}
          placeholder="Select category"
          disabled={disabled}
          options={categories.map((c) => ({
            value: c.id,
            label: c.parentId
              ? `${categories.find((p) => p.id === c.parentId)?.name ?? ""} › ${c.name}`
              : c.name,
          }))}
          onChange={(categoryId) => onChange({ ...value, categoryId })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="batch-access">Access level</Label>
        <OptionSelect<DocumentAccessLevel>
          id="batch-access"
          value={value.accessLevel}
          disabled={disabled}
          options={documentAccessLevels}
          onChange={(accessLevel) => onChange({ ...value, accessLevel })}
        />
        {accessHint && <p className="text-xs text-muted-foreground">{accessHint}</p>}
      </div>
    </div>
  )
}
