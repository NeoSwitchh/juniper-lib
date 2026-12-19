/**
 * Search service (mocked stand-in for Meilisearch/Elasticsearch):
 * fuzzy/exact full-text matching over titles, metadata and OCR text,
 * multi-field filtering, sorting, relevancy snippets and facets.
 */
import { categories } from "@/lib/data/categories"
import { documentFullText, documents } from "@/lib/data/documents"
import { delay, paginate } from "@/lib/services/mock"
import type { Paginated } from "@/lib/types/common"
import type { Document } from "@/lib/types/document"
import type { SearchFacets, SearchFilters, SearchHit, SearchQuery } from "@/lib/types/search"

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function haystack(doc: Document): string {
  const category = categories.find((c) => c.id === doc.categoryId)?.name ?? ""
  return [doc.title, doc.client, doc.matterNumber, category, doc.tags.join(" "), documentFullText[doc.id] ?? ""]
    .join(" ")
    .toLowerCase()
}

function score(doc: Document, terms: string[], mode: SearchQuery["mode"]): number {
  const text = haystack(doc)
  if (terms.length === 0) return 1
  if (mode === "exact") return text.includes(terms.join(" ")) ? 2 : 0
  return terms.reduce((acc, term) => {
    if (doc.title.toLowerCase().includes(term)) return acc + 2
    // Fuzzy: allow a prefix match of at least 3 chars.
    if (text.includes(term) || (term.length > 3 && text.includes(term.slice(0, -1)))) return acc + 1
    return acc
  }, 0)
}

function buildSnippet(doc: Document, terms: string[]): string {
  const source = documentFullText[doc.id] ?? doc.title
  let snippet = source.length > 200 ? `${source.slice(0, 200)}…` : source
  for (const term of terms) {
    if (!term) continue
    snippet = snippet.replace(new RegExp(`(${escapeRegExp(term)})`, "gi"), "<mark>$1</mark>")
  }
  return snippet
}

function matchesFilters(doc: Document, filters: SearchFilters = {}): boolean {
  if (filters.categoryIds?.length && !filters.categoryIds.includes(doc.categoryId)) return false
  if (filters.matterNumber && !doc.matterNumber.toLowerCase().includes(filters.matterNumber.toLowerCase())) return false
  if (filters.client && doc.client !== filters.client) return false
  if (filters.digitizationStatus?.length && !filters.digitizationStatus.includes(doc.digitizationStatus)) return false
  const day = doc.uploadedAt.slice(0, 10)
  if (filters.dateFrom && day < filters.dateFrom) return false
  if (filters.dateTo && day > filters.dateTo) return false
  return true
}

export async function searchDocuments(query: SearchQuery): Promise<Paginated<SearchHit>> {
  await delay()
  const terms = query.q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const hits: SearchHit[] = documents
    .filter((doc) => matchesFilters(doc, query.filters))
    .map((doc) => ({ document: doc, score: score(doc, terms, query.mode), snippet: buildSnippet(doc, terms) }))
    .filter((hit) => hit.score > 0)

  switch (query.sort ?? "relevance") {
    case "newest":
      hits.sort((a, b) => b.document.uploadedAt.localeCompare(a.document.uploadedAt))
      break
    case "oldest":
      hits.sort((a, b) => a.document.uploadedAt.localeCompare(b.document.uploadedAt))
      break
    case "title":
      hits.sort((a, b) => a.document.title.localeCompare(b.document.title))
      break
    default:
      hits.sort((a, b) => b.score - a.score)
  }
  return paginate(hits, query.page, query.pageSize)
}

function countBy(values: string[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const v of values) map.set(v, (map.get(v) ?? 0) + 1)
  return map
}

export async function getSearchFacets(): Promise<SearchFacets> {
  await delay(100)
  const byCategory = countBy(documents.map((d) => d.categoryId))
  const byClient = countBy(documents.map((d) => d.client))
  const byStatus = countBy(documents.map((d) => d.digitizationStatus))
  return {
    categories: categories.map((c) => ({ value: c.id, label: c.name, count: byCategory.get(c.id) ?? 0 })),
    clients: [...byClient].map(([value, count]) => ({ value, label: value, count })),
    digitizationStatus: [...byStatus].map(([value, count]) => ({
      value,
      label: value.replace("_", " "),
      count,
    })),
  }
}
