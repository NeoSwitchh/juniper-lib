"use client"

import { useState } from "react"
import { MetadataFieldBuilder } from "@/components/admin/metadata-field-builder"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Category, MetadataField } from "@/lib/types/admin"

function FieldPreview({ field }: { field: MetadataField }) {
  const label = (
    <span className="text-xs font-medium">
      {field.label || <em className="text-muted-foreground">Untitled</em>}
      {field.required && <span className="text-destructive"> *</span>}
    </span>
  )
  if (field.type === "boolean") {
    return (
      <label className="flex items-center gap-2">
        <input type="checkbox" disabled className="accent-primary" />
        {label}
      </label>
    )
  }
  return (
    <div className="space-y-1">
      {label}
      {field.type === "select" ? (
        <select
          disabled
          className="h-7 w-full rounded-md border border-input bg-transparent px-2 text-xs"
        >
          <option>{field.options?.filter(Boolean).join(" / ") || "No options"}</option>
        </select>
      ) : (
        <Input disabled type={field.type} placeholder={field.type} />
      )}
    </div>
  )
}

/**
 * Edits one category: name, description and its metadata schema, with a
 * live preview of the resulting upload form. Mount with `key` per category.
 */
export function CategoryEditor({
  category,
  isNew,
  parentName,
  usage,
  onSave,
  onDelete,
}: {
  category: Category
  isNew: boolean
  parentName?: string
  usage: number
  onSave: (category: Category) => Promise<string | null>
  onDelete: () => void
}) {
  const [draft, setDraft] = useState<Category>(category)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const dirty = JSON.stringify(draft) !== JSON.stringify(category)

  async function save() {
    setSaving(true)
    const cleaned: Category = {
      ...draft,
      fields: draft.fields.map((f) =>
        f.type === "select"
          ? { ...f, options: (f.options ?? []).map((o) => o.trim()).filter(Boolean) }
          : f
      ),
    }
    const message = await onSave(cleaned)
    setSaving(false)
    setError(message)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
      <Card size="sm">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle>{isNew ? "New category" : category.name}</CardTitle>
            {parentName && <Badge variant="outline">in {parentName}</Badge>}
            {!isNew && <Badge variant="secondary">{usage} docs</Badge>}
          </div>
          <div className="flex gap-2">
            {!isNew && (
              <Button variant="destructive" onClick={onDelete} disabled={saving}>
                Delete
              </Button>
            )}
            <Button onClick={save} disabled={saving || (!dirty && !isNew)}>
              {saving ? "Saving…" : "Save schema"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="cat-name">Name</Label>
              <Input
                id="cat-name"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                rows={2}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Metadata fields</h3>
            <MetadataFieldBuilder
              fields={draft.fields}
              onChange={(fields) => setDraft({ ...draft, fields })}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </CardContent>
      </Card>

      <Card size="sm" className="h-fit">
        <CardHeader>
          <CardTitle>Upload form preview</CardTitle>
          <p className="text-xs text-muted-foreground">
            Extra fields shown when filing a {draft.name || "new"} document.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {draft.fields.length === 0 ? (
            <p className="text-xs text-muted-foreground">No custom fields.</p>
          ) : (
            draft.fields.map((f) => <FieldPreview key={f.id} field={f} />)
          )}
        </CardContent>
      </Card>
    </div>
  )
}
