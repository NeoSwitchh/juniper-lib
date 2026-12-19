import { SearchForm } from "@/components/search/search-form"
import type { SearchMatchMode } from "@/lib/types/search"
import { cn } from "@/lib/utils"

interface SearchHeroProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Background image (defaults to the library photo used across the app). */
  imageSrc?: string
  defaultQuery?: string
  defaultMode?: SearchMatchMode
  /** Replace the default <SearchForm/> (e.g. for a banner without search). */
  children?: React.ReactNode
  className?: string
}

/**
 * Hero / banner: blurred background photo with a dark overlay and a centered
 * liquid-glass search bar. Shared by the home page and /search.
 * The overlay is always dark, so foreground colours are fixed (white) and the
 * banner looks identical in light and dark themes.
 */
export function SearchHero({
  title = "Juniper Document Archive",
  description = "Search case files, contracts and digitized records",
  imageSrc = "/library-example.webp",
  defaultQuery,
  defaultMode,
  children,
  className,
}: SearchHeroProps) {
  return (
    <section className={cn("relative", className)}>
      <div className="absolute inset-0 overflow-hidden rounded-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt=""
          aria-hidden="true"
          className="h-full w-full scale-105 rounded-xl object-cover blur-sm"
        />
        <div className="absolute inset-0 bg-black/50" aria-hidden="true" />
      </div>
      <div className="relative flex flex-col items-center px-4 py-8">
        {title && (
          <h1 className="mb-2 text-center text-3xl font-bold text-white">{title}</h1>
        )}
        {description && (
          <p className="mb-6 text-center text-sm text-white/70">{description}</p>
        )}
        {children ?? <SearchForm defaultQuery={defaultQuery} defaultMode={defaultMode} />}
      </div>
    </section>
  )
}
