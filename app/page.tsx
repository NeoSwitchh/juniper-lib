import { MainLayout } from "@/components/layout/main-layout"
import { SearchForm } from "@/components/search/search-form"

export default function HomePage() {
  return (
    <MainLayout>
      <div className="relative">
        <div className="absolute inset-0 overflow-hidden rounded-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/library-example.webp"
            alt=""
            aria-hidden="true"
            className="h-80 w-full rounded-xl object-cover blur-sm"
          />
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" />
        </div>
        <div className="relative flex flex-col items-center py-8">
          <h1 className="mb-2 text-3xl font-bold text-white">
            Juniper Document Archive
          </h1>
          <p className="mb-6 text-sm text-white/70">
            Search case files, contracts and digitized records
          </p>
          <SearchForm />
        </div>
      </div>
    </MainLayout>
  )
}
