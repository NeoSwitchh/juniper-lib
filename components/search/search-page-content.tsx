"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { FilterHorizontalIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { countActiveFilters, FilterSidebar } from "@/components/search/filter-sidebar"
import { Pagination } from "@/components/search/pagination"
import { SearchHero } from "@/components/search/search-hero"
import {
  SearchEmptyState,
  SearchResultList,
  SearchResultsSkeleton,
} from "@/components/search/search-results"
import { SortToolbar, type ResultViewMode } from "@/components/search/sort-toolbar"
import { getSearchFacets, searchDocuments } from "@/lib/services/search"
import type { Paginated } from "@/lib/types/common"
import type {
  SearchFacets,
  SearchFilters,
  SearchHit,
  SearchMatchMode,
  SearchQuery,
  SearchSort,
} from "@/lib/types/search"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 6

function filtersFromParams(params: URLSearchParams): SearchFilters {
  const category = params.get("category")
  return {
    client: params.get("client") ?? undefined,
    matterNumber: params.get("matter") ?? undefined,
    categoryIds: category ? [category] : undefined,
    dateFrom: params.get("from") ?? undefined,
    dateTo: params.get("to") ?? undefined,
  }
}

function SearchResultsSection({ params }: { params: URLSearchParams }) {
  const q = params.get("q") ?? ""
  const mode: SearchMatchMode = params.get("mode") === "exact" ? "exact" : "fuzzy"

  const [filters, setFilters] = useState<SearchFilters>(() => filtersFromParams(params))
  const [sort, setSort] = useState<SearchSort>("relevance")
  const [viewMode, setViewMode] = useState<ResultViewMode>("list")
  const [page, setPage] = useState(1)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [facets, setFacets] = useState<SearchFacets | null>(null)
  const [response, setResponse] = useState<{
    key: string
    data: Paginated<SearchHit>
  } | null>(null)

  const query: SearchQuery = useMemo(
    () => ({ q, mode, sort, filters, page, pageSize: PAGE_SIZE }),
    [q, mode, sort, filters, page]
  )
  const queryKey = JSON.stringify(query)
  const loading = response?.key !== queryKey
  const result = response?.data
  const activeFilters = countActiveFilters(filters)

  useEffect(() => {
    let cancelled = false
    getSearchFacets().then((data) => !cancelled && setFacets(data))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    searchDocuments(query).then((data) => {
      if (!cancelled) setResponse({ key: JSON.stringify(query), data })
    })
    return () => {
      cancelled = true
    }
  }, [query])

  function updateFilters(next: SearchFilters) {
    setFilters(next)
    setPage(1)
  }

  return (
    <section className="relative isolate" aria-label="Search results">
      {/* Soft colour wash behind the glass panels so the frosted effect reads in both themes. */}
      <div aria-hidden="true" className="glass-backdrop pointer-events-none absolute inset-0 -z-10" />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold">Search Results</h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {result && !loading
              ? `${result.total} ${result.total === 1 ? "document" : "documents"}${q ? ` for “${q}”` : ""}`
              : "Searching…"}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="md:hidden"
          aria-expanded={showMobileFilters}
          aria-controls="search-filters"
          onClick={() => setShowMobileFilters((open) => !open)}
        >
          <HugeiconsIcon icon={FilterHorizontalIcon} data-icon="inline-start" />
          Filters{activeFilters > 0 ? ` (${activeFilters})` : ""}
        </Button>
      </div>

      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        <aside
          id="search-filters"
          className={cn(
            "w-full shrink-0 md:sticky md:top-20 md:block md:max-h-[calc(100vh-6rem)] md:w-64 md:overflow-y-auto md:rounded-xl",
            !showMobileFilters && "hidden"
          )}
        >
          <FilterSidebar facets={facets} filters={filters} onChange={updateFilters} />
        </aside>

        <div className="min-w-0 flex-1">
          <SortToolbar
            sort={sort}
            onSortChange={(value) => {
              setSort(value)
              setPage(1)
            }}
            viewMode={viewMode}
            onViewChange={setViewMode}
          />

          {!result || (loading && result.items.length === 0) ? (
            <SearchResultsSkeleton viewMode={viewMode} />
          ) : result.items.length === 0 ? (
            <SearchEmptyState
              query={q}
              hasFilters={activeFilters > 0}
              onClearFilters={() => updateFilters({})}
            />
          ) : (
            <>
              <SearchResultList hits={result.items} viewMode={viewMode} refreshing={loading} />
              {result.totalPages > 1 && (
                <Pagination
                  currentPage={result.page}
                  totalPages={result.totalPages}
                  onPageChange={setPage}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}

function SearchPageInner() {
  const params = useSearchParams()
  const key = params.toString()
  const q = params.get("q") ?? ""
  const mode: SearchMatchMode = params.get("mode") === "exact" ? "exact" : "fuzzy"

  return (
    <>
      <SearchHero key={`hero-${key}`} defaultQuery={q} defaultMode={mode} className="mb-8" />
      <SearchResultsSection key={key} params={new URLSearchParams(key)} />
    </>
  )
}

/**
 * Client body of /search (hero + results). Kept out of `app/search/page.tsx`
 * so the page — and the shared MainLayout/Navbar/Footer — stay Server
 * Components. When the page itself was "use client" the whole layout was
 * hydrated, so build-time values in it (e.g. the footer's copyright year on
 * this statically prerendered page) could mismatch the client render.
 */
export function SearchPageContent() {
  return (
    <Suspense
      fallback={
        <>
          <SearchHero className="mb-8" />
          <SearchResultsSkeleton />
        </>
      }
    >
      <SearchPageInner />
    </Suspense>
  )
}
