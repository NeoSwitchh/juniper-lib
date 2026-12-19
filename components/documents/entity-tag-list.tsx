"use client"

import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01Icon,
  Briefcase01Icon,
  Calendar03Icon,
  Cancel01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons"
import { OptionSelect } from "@/components/layout/option-select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { EntityTag, EntityType } from "@/lib/types/document"
import { cn } from "@/lib/utils"

const entityMeta: Record<EntityType, { label: string; icon: typeof UserIcon; className: string }> = {
  date: {
    label: "Dates",
    icon: Calendar03Icon,
    className: "bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-200",
  },
  name: {
    label: "Names",
    icon: UserIcon,
    className: "bg-violet-100 text-violet-900 dark:bg-violet-500/15 dark:text-violet-200",
  },
  case_id: {
    label: "Case IDs",
    icon: Briefcase01Icon,
    className: "bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200",
  },
}

const typeOptions = (Object.keys(entityMeta) as EntityType[]).map((t) => ({
  value: t,
  label: entityMeta[t].label,
}))

/** Auto-detected entity tags grouped by type, with manual override. */
export function EntityTagList({
  entities,
  onChange,
  readOnly,
}: {
  entities: EntityTag[]
  onChange: (entities: EntityTag[]) => void
  readOnly?: boolean
}) {
  const [type, setType] = useState<EntityType>("date")
  const [value, setValue] = useState("")

  function add() {
    const v = value.trim()
    if (!v) return
    onChange([...entities, { type, value: v, confidence: 1 }])
    setValue("")
  }

  return (
    <div className="space-y-4">
      {(Object.keys(entityMeta) as EntityType[]).map((t) => {
        const meta = entityMeta[t]
        const list = entities.filter((e) => e.type === t)
        return (
          <div key={t}>
            <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
              <HugeiconsIcon icon={meta.icon} className="size-3.5" />
              {meta.label}
            </h4>
            {list.length === 0 ? (
              <p className="text-xs text-muted-foreground">None detected.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {list.map((entity) => (
                  <span
                    key={`${entity.type}-${entity.value}`}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
                      meta.className
                    )}
                    title={`Confidence ${(entity.confidence * 100).toFixed(0)}%`}
                  >
                    {entity.value}
                    <span className="opacity-60">{(entity.confidence * 100).toFixed(0)}%</span>
                    {!readOnly && (
                      <button
                        type="button"
                        aria-label={`Remove ${entity.value}`}
                        className="rounded-sm opacity-60 hover:opacity-100"
                        onClick={() => onChange(entities.filter((e) => e !== entity))}
                      >
                        <HugeiconsIcon icon={Cancel01Icon} className="size-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>
        )
      })}

      {!readOnly && (
        <div className="flex gap-2">
          <OptionSelect<EntityType>
            aria-label="Entity type"
            className="w-28"
            value={type}
            options={typeOptions}
            onChange={setType}
          />
          <Input
            aria-label="Entity value"
            placeholder="Add tag…"
            value={value}
            className="h-8"
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                add()
              }
            }}
          />
          <Button variant="outline" size="icon" aria-label="Add tag" onClick={add} className="size-8">
            <HugeiconsIcon icon={Add01Icon} />
          </Button>
        </div>
      )}
    </div>
  )
}
