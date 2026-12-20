import type { Metadata } from "next"
import { MainLayout } from "@/components/layout/main-layout"
import { SearchPageContent } from "@/components/search/search-page-content"

export const metadata: Metadata = {
  title: "Search · Juniper Archive",
}

/** /search — full-text document search (hero + filterable results). */
export default function SearchPage() {
  return (
    <MainLayout>
      <SearchPageContent />
    </MainLayout>
  )
}
