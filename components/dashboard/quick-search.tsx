"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/** Compact search bar that hands the query off to /search. */
export function QuickSearch() {
  const router = useRouter()
  const [query, setQuery] = useState("")

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const q = query.trim()
    router.push(
      q ? `/search?${new URLSearchParams({ q }).toString()}` : "/search"
    )
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className="flex w-full gap-2 sm:max-w-md"
    >
      <div className="relative flex-1">
        <HugeiconsIcon
          icon={Search01Icon}
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Quick search documents, clients, matters…"
          aria-label="Quick search"
          className="h-8 pl-8"
        />
      </div>
      <Button type="submit" size="sm" className="h-8">
        Search
      </Button>
    </form>
  )
}
