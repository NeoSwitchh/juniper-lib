"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AdvancedSearchModal } from "@/components/search/advanced-search-modal"
import type { SearchMatchMode } from "@/lib/types/search"
import { cn } from "@/lib/utils"

const matchModes: { value: SearchMatchMode; label: string }[] = [
  { value: "fuzzy", label: "Fuzzy match" },
  { value: "exact", label: "Exact match" },
]

/** Liquid-glass search bar; designed to sit on the dark hero overlay (see SearchHero). */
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
    <form
      onSubmit={submit}
      role="search"
      className="glass-hero flex w-full max-w-3xl flex-col gap-3 rounded-xl p-4"
    >
      <div className="relative flex items-center">
        <HugeiconsIcon
          icon={Search01Icon}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 size-4 text-white/60"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search documents, clients, matter numbers, OCR text..."
          aria-label="Search documents"
          className="h-10 rounded-lg border-white/30 bg-white/15 pr-24 pl-9 text-sm text-white placeholder:text-white/60 focus-visible:border-white/60 focus-visible:ring-white/30 md:text-sm dark:bg-white/10"
        />
        <Button type="submit" size="sm" className="absolute right-2 h-7 px-3">
          Search
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Match mode">
          {matchModes.map((option) => {
            const active = mode === option.value
            return (
              <Button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                variant={active ? "default" : "secondary"}
                size="xs"
                className={cn(
                  !active &&
                    "border-white/20 bg-white/15 text-white hover:bg-white/25 dark:bg-white/10"
                )}
                onClick={() => setMode(option.value)}
              >
                {option.label}
              </Button>
            )
          })}
        </div>
        <div className="flex gap-2 text-xs">
          <AdvancedSearchModal />
        </div>
      </div>
    </form>
  )
}
