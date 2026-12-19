"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AdvancedSearchModal } from "@/components/search/advanced-search-modal"
import type { SearchMatchMode } from "@/lib/types/search"

const matchModes: { value: SearchMatchMode; label: string }[] = [
  { value: "fuzzy", label: "Fuzzy match" },
  { value: "exact", label: "Exact match" },
]

export function SearchForm({
  defaultQuery = "",
  defaultMode = "fuzzy",
}: {
  defaultQuery?: string
  defaultMode?: SearchMatchMode
}) {
  const router = useRouter()
  const [query, setQuery] = useState(defaultQuery)
  const [mode, setMode] = useState<SearchMatchMode>(defaultMode)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams({ q: query.trim(), mode })
    router.push(`/search?${params.toString()}`)
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-3xl flex-col gap-3">
      <div className="relative flex items-center gap-2">
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search documents, clients, matter numbers, OCR text..."
          aria-label="Search documents"
          className="h-9 pr-20"
        />
        <Button type="submit" size="sm" className="absolute right-2 h-6">
          Search
        </Button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {matchModes.map((option) => (
          <Button
            key={option.value}
            type="button"
            variant={mode === option.value ? "default" : "secondary"}
            size="xs"
            onClick={() => setMode(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      <div className="flex gap-2 pt-1 text-xs">
        <AdvancedSearchModal />
      </div>
    </form>
  )
}
