"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import { LayoutGridIcon, ListViewIcon } from "@hugeicons/core-free-icons"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import type { SearchSort } from "@/lib/types/search"

export type ResultViewMode = "grid" | "list"

const sortOptions: { value: SearchSort; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "Title A-Z" },
]

export function SortToolbar({
  sort,
  onSortChange,
  viewMode,
  onViewChange,
}: {
  sort: SearchSort
  onSortChange: (sort: SearchSort) => void
  viewMode: ResultViewMode
  onViewChange: (mode: ResultViewMode) => void
}) {
  return (
    <div className="glass-panel mb-4 flex items-center justify-between rounded-xl px-3 py-2">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Sort by:</span>
        <Select
          items={sortOptions}
          value={sort}
          onValueChange={(value) => value && onSortChange(value as SearchSort)}
        >
          <SelectTrigger className="h-8 w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-1.5">
        <Button
          variant={viewMode === "grid" ? "default" : "secondary"}
          size="sm"
          className="h-7 w-7 p-0"
          aria-label="Grid view"
          onClick={() => onViewChange("grid")}
        >
          <HugeiconsIcon icon={LayoutGridIcon} className="h-4 w-4" />
        </Button>
        <Button
          variant={viewMode === "list" ? "default" : "secondary"}
          size="sm"
          className="h-7 w-7 p-0"
          aria-label="List view"
          onClick={() => onViewChange("list")}
        >
          <HugeiconsIcon icon={ListViewIcon} className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
