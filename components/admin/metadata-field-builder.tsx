"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons"
import { OptionSelect } from "@/components/layout/option-select"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import type { MetadataField, MetadataFieldType } from "@/lib/types/admin"

const FIELD_TYPES: { value: MetadataFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "select", label: "Select" },
  { value: "boolean", label: "Yes / No" },
]

/** "Exhibit No." → "exhibitNo" */
export function toFieldKey(label: string): string {
  const words = label
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  return words
    .map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
    .join("")
}

/** Dynamic metadata field builder: custom fields per document type. */
export function MetadataFieldBuilder({
  fields,
  onChange,
}: {
  fields: MetadataField[]
  onChange: (fields: MetadataField[]) => void
}) {
  function update(index: number, patch: Partial<MetadataField>) {
    onChange(fields.map((f, i) => (i === index ? { ...f, ...patch } : f)))
  }

  function move(index: number, delta: number) {
    const next = [...fields]
    const [item] = next.splice(index, 1)
    next.splice(index + delta, 0, item)
    onChange(next)
  }

  function add() {
    onChange([
      ...fields,
      { id: `f-${Date.now()}`, key: "", label: "", type: "text", required: false },
    ])
  }

  return (
    <div className="space-y-2">
      {fields.length === 0 && (
        <p className="rounded-md border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
          No custom fields yet — documents in this category only use the standard metadata.
        </p>
      )}
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid gap-2 rounded-lg border border-border bg-muted/30 p-2 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_120px_auto_auto]"
        >
          <Input
            aria-label="Field label"
            placeholder="Label, e.g. Exhibit No."
            value={field.label}
            onChange={(e) => {
              const label = e.target.value
              // Keep the key in sync until the admin edits it by hand.
              const autoKey = !field.key || field.key === toFieldKey(field.label)
              update(index, { label, ...(autoKey ? { key: toFieldKey(label) } : {}) })
            }}
          />
          <Input
            aria-label="Field key"
            placeholder="key"
            value={field.key}
            className="font-mono"
            onChange={(e) => update(index, { key: e.target.value })}
          />
          <OptionSelect
            aria-label="Field type"
            value={field.type}
            options={FIELD_TYPES}
            onChange={(type) =>
              update(index, { type, options: type === "select" ? (field.options ?? []) : undefined })
            }
          />
          <label className="flex items-center gap-1.5 text-xs">
            <Checkbox
              checked={field.required}
              onCheckedChange={(c) => update(index, { required: c === true })}
            />
            Required
          </label>
          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Move up"
              disabled={index === 0}
              onClick={() => move(index, -1)}
            >
              <HugeiconsIcon icon={ArrowUp01Icon} />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Move down"
              disabled={index === fields.length - 1}
              onClick={() => move(index, 1)}
            >
              <HugeiconsIcon icon={ArrowDown01Icon} />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${field.label || "field"}`}
              onClick={() => onChange(fields.filter((_, i) => i !== index))}
            >
              <HugeiconsIcon icon={Delete02Icon} className="text-destructive" />
            </Button>
          </div>
          {field.type === "select" && (
            <Input
              aria-label="Select options"
              placeholder="Options, comma separated"
              className="sm:col-span-5"
              value={(field.options ?? []).join(", ")}
              onChange={(e) =>
                update(index, { options: e.target.value.split(",").map((o) => o.trimStart()) })
              }
            />
          )}
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={add}>
        <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" />
        Add field
      </Button>
    </div>
  )
}
