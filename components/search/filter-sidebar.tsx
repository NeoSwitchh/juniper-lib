"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import { FilterHorizontalIcon, FilterRemoveIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import type { DigitizationStatus } from "@/lib/types/document"
import type { SearchFacetValue, SearchFacets, SearchFilters } from "@/lib/types/search"
import { cn } from "@/lib/utils"

function toggle<T>(list: T[] | undefined, value: T, checked: boolean): T[] {
  const set = new Set(list ?? [])
  if (checked) set.add(value)
  else set.delete(value)
  return [...set]
}

/** Number of filter fields currently narrowing the result set. */
export function countActiveFilters(filters: SearchFilters): number {
  return [
    filters.categoryIds?.length,
    filters.matterNumber?.trim(),
    filters.client,
    filters.dateFrom,
    filters.dateTo,
    filters.digitizationStatus?.length,
  ].filter(Boolean).length
}

const glassInput = "bg-white/50 dark:bg-white/5 border-black/10 dark:border-white/15"

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">{title}</legend>
      {children}
    </fieldset>
  )
}

function FacetCheckbox({
  id,
  facet,
  checked,
  onCheckedChange,
  className,
}: {
  id: string
  facet: SearchFacetValue
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  className?: string
}) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox id={id} checked={checked} onCheckedChange={onCheckedChange} />
      <Label htmlFor={id} className={cn("flex-1 justify-between text-sm font-normal", className)}>
        <span>{facet.label}</span>
        <span className="text-xs text-muted-foreground tabular-nums">{facet.count}</span>
      </Label>
    </div>
  )
}

export function FilterSidebar({
  facets,
  filters,
  onChange,
  className,
}: {
  facets: SearchFacets | null
  filters: SearchFilters
  onChange: (filters: SearchFilters) => void
  className?: string
}) {
  const active = countActiveFilters(filters)

  return (
    <div className={cn("glass-panel space-y-5 rounded-xl p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <HugeiconsIcon icon={FilterHorizontalIcon} className="size-4" />
          Filters
          {active > 0 && (
            <span className="rounded-full bg-primary px-1.5 text-[0.625rem] leading-4 text-primary-foreground">
              {active}
            </span>
          )}
        </h2>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={active === 0}
          onClick={() => onChange({})}
        >
          <HugeiconsIcon icon={FilterRemoveIcon} data-icon="inline-start" />
          Clear
        </Button>
      </div>

      <Separator />

      {!facets ? (
        <FilterSidebarSkeleton />
      ) : (
        <>
          <FilterSection title="Category">
            <div className="space-y-2">
              {facets.categories.map((facet) => (
                <FacetCheckbox
                  key={facet.value}
                  id={`category-${facet.value}`}
                  facet={facet}
                  checked={filters.categoryIds?.includes(facet.value) ?? false}
                  onCheckedChange={(checked) =>
                    onChange({
                      ...filters,
                      categoryIds: toggle(filters.categoryIds, facet.value, checked),
                    })
                  }
                />
              ))}
            </div>
          </FilterSection>

          <Separator />

          <div>
            <Label htmlFor="filter-matter" className="mb-3 text-sm font-semibold">
              Case / Matter #
            </Label>
            <Input
              id="filter-matter"
              placeholder="e.g. LIT-2026-014"
              className={glassInput}
              value={filters.matterNumber ?? ""}
              onChange={(e) =>
                onChange({ ...filters, matterNumber: e.target.value || undefined })
              }
            />
          </div>

          <Separator />

          <FilterSection title="Date Range">
            <div className="grid grid-cols-[auto_1fr] items-center gap-2 text-xs text-muted-foreground">
              <Label htmlFor="filter-from" className="text-xs font-normal">
                From
              </Label>
              <Input
                id="filter-from"
                type="date"
                className={glassInput}
                value={filters.dateFrom ?? ""}
                onChange={(e) => onChange({ ...filters, dateFrom: e.target.value || undefined })}
              />
              <Label htmlFor="filter-to" className="text-xs font-normal">
                To
              </Label>
              <Input
                id="filter-to"
                type="date"
                className={glassInput}
                value={filters.dateTo ?? ""}
                onChange={(e) => onChange({ ...filters, dateTo: e.target.value || undefined })}
              />
            </div>
          </FilterSection>

          <Separator />

          <FilterSection title="Client">
            <div className="space-y-2">
              {facets.clients.map((facet) => (
                <FacetCheckbox
                  key={facet.value}
                  id={`client-${facet.value}`}
                  facet={facet}
                  checked={filters.client === facet.value}
                  onCheckedChange={(checked) =>
                    onChange({ ...filters, client: checked ? facet.value : undefined })
                  }
                />
              ))}
            </div>
          </FilterSection>

          <Separator />

          <FilterSection title="Digitization Status">
            <div className="space-y-2">
              {facets.digitizationStatus.map((facet) => {
                const value = facet.value as DigitizationStatus
                return (
                  <FacetCheckbox
                    key={facet.value}
                    id={`status-${facet.value}`}
                    facet={facet}
                    className="capitalize"
                    checked={filters.digitizationStatus?.includes(value) ?? false}
                    onCheckedChange={(checked) =>
                      onChange({
                        ...filters,
                        digitizationStatus: toggle(filters.digitizationStatus, value, checked),
                      })
                    }
                  />
                )
              })}
            </div>
          </FilterSection>
        </>
      )}
    </div>
  )
}

function FilterSidebarSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading filters">
      {[4, 1, 2, 3].map((rows, section) => (
        <div key={section} className="space-y-2">
          <div className="h-4 w-24 animate-pulse rounded bg-foreground/10" />
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="h-4 w-full animate-pulse rounded bg-foreground/5" />
          ))}
        </div>
      ))}
    </div>
  )
}
