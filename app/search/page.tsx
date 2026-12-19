"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { FilterSidebar } from "@/components/search/filter-sidebar"
import { Pagination } from "@/components/search/pagination"
import { SearchForm } from "@/components/search/search-form"
import { SearchResultCard } from "@/components/search/search-result-card"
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

function SearchContent({ params }: { params: URLSearchParams }) {
  const q = params.get("q") ?? ""
  const mode: SearchMatchMode = params.get("mode") === "exact" ? "exact" : "fuzzy"

  const [filters, setFilters] = useState<SearchFilters>(() => ({
    client: params.get("client") ?? undefined,
    matterNumber: params.get("matter") ?? undefined,
    categoryIds: params.get("category") ? [params.get("category")!] : undefined,
    dateFrom: params.get("from") ?? undefined,
    dateTo: params.get("to") ?? undefined,
  }))
  const [sort, setSort] = useState<SearchSort>("relevance")
  const [viewMode, setViewMode] = useState<ResultViewMode>("list")
  const [page, setPage] = useState(1)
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

  const result = response?.data

  function updateFilters(next: SearchFilters) {
    setFilters(next)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-center rounded-xl bg-neutral-900 px-4 py-6">
        <SearchForm defaultQuery={q} defaultMode={mode} />
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Search Results</h1>
        {result && (
          <p className="text-sm text-muted-foreground">
            {result.total} results{q ? ` for "${q}"` : ""}
          </p>
        )}
      </div>

      <div className="flex gap-6">
        <aside className="hidden w-64 shrink-0 md:block">
          {facets && (
            <FilterSidebar facets={facets} filters={filters} onChange={updateFilters} />
          )}
        </aside>

        <div className="flex-1">
          <SortToolbar
            sort={sort}
            onSortChange={(value) => {
              setSort(value)
              setPage(1)
            }}
            viewMode={viewMode}
            onViewChange={setViewMode}
          />

          {loading && !result ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Searching…</p>
          ) : result && result.items.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No documents match your search.
            </p>
          ) : (
            result && (
              <>
                <div
                  className={cn(
                    "grid gap-4",
                    viewMode === "grid" && "sm:grid-cols-2",
                    loading && "opacity-60"
                  )}
                >
                  {result.items.map((hit) => (
                    <SearchResultCard key={hit.document.id} hit={hit} />
                  ))}
                </div>
                <Pagination
                  currentPage={result.page}
                  totalPages={result.totalPages}
                  onPageChange={setPage}
                />
              </>
            )
          )}
        </div>
      </div>
    </div>
  )
}

function SearchPageInner() {
  const params = useSearchParams()
  const key = params.toString()
  return <SearchContent key={key} params={new URLSearchParams(key)} />
}

export default function SearchPage() {
  return (
    <MainLayout>
      <Suspense fallback={<div>Loading...</div>}>
        <SearchPageInner />
      </Suspense>
    </MainLayout>
  )
}
