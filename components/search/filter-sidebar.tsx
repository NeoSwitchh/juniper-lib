"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import type { DigitizationStatus } from "@/lib/types/document"
import type { SearchFacets, SearchFilters } from "@/lib/types/search"

function toggle<T>(list: T[] | undefined, value: T, checked: boolean): T[] {
  const set = new Set(list ?? [])
  if (checked) set.add(value)
  else set.delete(value)
  return [...set]
}

export function FilterSidebar({
  facets,
  filters,
  onChange,
}: {
  facets: SearchFacets
  filters: SearchFilters
  onChange: (filters: SearchFilters) => void
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-sm font-semibold">Category</h3>
        <div className="space-y-2">
          {facets.categories.map((facet) => (
            <div key={facet.value} className="flex items-center gap-2">
              <Checkbox
                id={`category-${facet.value}`}
                checked={filters.categoryIds?.includes(facet.value) ?? false}
                onCheckedChange={(checked) =>
                  onChange({
                    ...filters,
                    categoryIds: toggle(filters.categoryIds, facet.value, checked),
                  })
                }
              />
              <Label htmlFor={`category-${facet.value}`} className="text-sm">
                {facet.label}
                <span className="text-muted-foreground">({facet.count})</span>
              </Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <Label htmlFor="filter-matter" className="mb-3 text-sm font-semibold">
          Case / Matter #
        </Label>
        <Input
          id="filter-matter"
          placeholder="e.g. LIT-2026-014"
          value={filters.matterNumber ?? ""}
          onChange={(e) => onChange({ ...filters, matterNumber: e.target.value })}
        />
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 text-sm font-semibold">Date Range</h3>
        <div className="space-y-2">
          <Input
            type="date"
            aria-label="From date"
            value={filters.dateFrom ?? ""}
            onChange={(e) => onChange({ ...filters, dateFrom: e.target.value })}
          />
          <Input
            type="date"
            aria-label="To date"
            value={filters.dateTo ?? ""}
            onChange={(e) => onChange({ ...filters, dateTo: e.target.value })}
          />
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 text-sm font-semibold">Client</h3>
        <div className="space-y-2">
          {facets.clients.map((facet) => (
            <div key={facet.value} className="flex items-center gap-2">
              <Checkbox
                id={`client-${facet.value}`}
                checked={filters.client === facet.value}
                onCheckedChange={(checked) =>
                  onChange({ ...filters, client: checked ? facet.value : undefined })
                }
              />
              <Label htmlFor={`client-${facet.value}`} className="text-sm">
                {facet.label}
                <span className="text-muted-foreground">({facet.count})</span>
              </Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 text-sm font-semibold">Digitization Status</h3>
        <div className="space-y-2">
          {facets.digitizationStatus.map((facet) => (
            <div key={facet.value} className="flex items-center gap-2">
              <Checkbox
                id={`status-${facet.value}`}
                checked={
                  filters.digitizationStatus?.includes(
                    facet.value as DigitizationStatus
                  ) ?? false
                }
                onCheckedChange={(checked) =>
                  onChange({
                    ...filters,
                    digitizationStatus: toggle(
                      filters.digitizationStatus,
                      facet.value as DigitizationStatus,
                      checked
                    ),
                  })
                }
              />
              <Label htmlFor={`status-${facet.value}`} className="text-sm capitalize">
                {facet.label}
                <span className="text-muted-foreground">({facet.count})</span>
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
