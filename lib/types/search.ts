import type { PageRequest } from "@/lib/types/common"
import type { DigitizationStatus, Document } from "@/lib/types/document"

export type SearchMatchMode = "fuzzy" | "exact"

export type SearchSort = "relevance" | "newest" | "oldest" | "title"

export interface SearchFilters {
  categoryIds?: string[]
  matterNumber?: string
  client?: string
  dateFrom?: string
  dateTo?: string
  digitizationStatus?: DigitizationStatus[]
}

export interface SearchQuery extends PageRequest {
  q: string
  mode?: SearchMatchMode
  sort?: SearchSort
  filters?: SearchFilters
}

export interface SearchHit {
  document: Document
  score: number
  /** Relevancy snippet; matched terms are wrapped in <mark>. */
  snippet: string
}

export interface SearchFacetValue {
  value: string
  label: string
  count: number
}

export interface SearchFacets {
  categories: SearchFacetValue[]
  clients: SearchFacetValue[]
  digitizationStatus: SearchFacetValue[]
}
