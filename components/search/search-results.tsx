import { HugeiconsIcon } from "@hugeicons/react"
import { FileSearchIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { glassCardClass, SearchResultCard } from "@/components/search/search-result-card"
import type { SearchHit } from "@/lib/types/search"
import { cn } from "@/lib/utils"
import type { ResultViewMode } from "@/components/search/sort-toolbar"

function gridClass(viewMode: ResultViewMode) {
  return cn("grid gap-4", viewMode === "grid" && "sm:grid-cols-2")
}

export function SearchResultsSkeleton({
  count = 4,
  viewMode = "list",
}: {
  count?: number
  viewMode?: ResultViewMode
}) {
  return (
    <div className={gridClass(viewMode)} aria-busy="true" aria-label="Loading results">
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} className={glassCardClass}>
          <CardHeader className="space-y-2">
            <div className="h-4 w-2/3 animate-pulse rounded bg-foreground/10" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-foreground/5" />
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="h-3 w-full animate-pulse rounded bg-foreground/5" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-foreground/5" />
            <div className="flex gap-1.5 pt-1">
              <div className="h-4 w-16 animate-pulse rounded-full bg-foreground/10" />
              <div className="h-4 w-16 animate-pulse rounded-full bg-foreground/10" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function SearchEmptyState({
  query,
  hasFilters,
  onClearFilters,
}: {
  query?: string
  hasFilters?: boolean
  onClearFilters?: () => void
}) {
  return (
    <div className="glass-panel flex flex-col items-center rounded-xl px-6 py-14 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-foreground/5">
        <HugeiconsIcon icon={FileSearchIcon} className="size-6 text-muted-foreground" />
      </div>
      <h2 className="text-base font-semibold">No documents found</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {query ? (
          <>
            Nothing matches <span className="font-medium text-foreground">“{query}”</span>
            {hasFilters ? " with the current filters." : "."} Try fuzzy match or different
            keywords.
          </>
        ) : (
          "No documents match the current filters."
        )}
      </p>
      {hasFilters && onClearFilters && (
        <Button type="button" variant="outline" size="sm" className="mt-4" onClick={onClearFilters}>
          Clear filters
        </Button>
      )}
    </div>
  )
}

export function SearchResultList({
  hits,
  viewMode,
  refreshing,
}: {
  hits: SearchHit[]
  viewMode: ResultViewMode
  /** True while a newer query is in flight; dims the stale results. */
  refreshing?: boolean
}) {
  return (
    <div
      className={cn(gridClass(viewMode), "transition-opacity", refreshing && "opacity-60")}
      aria-busy={refreshing}
    >
      {hits.map((hit) => (
        <SearchResultCard key={hit.document.id} hit={hit} />
      ))}
    </div>
  )
}
