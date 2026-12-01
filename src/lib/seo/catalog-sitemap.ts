import type { MetadataRoute } from 'next'
import { clientInfoHeaders } from '@/lib/apollo/client-info'

export type CatalogPublication = {
  id: number
  updatedAt?: string | null
}

/** The API caps a page at 100, and a catalog is meant to outgrow that. */
const PAGE_SIZE = 100
/** Stops a broken totalPages from turning the sitemap into an endless loop. */
const MAX_PAGES = 50

const CATALOG_QUERY = `
  query SitemapPublications($pagination: PaginationInput) {
    publications(pagination: $pagination) {
      items { id updatedAt }
      totalPages
    }
  }
`

function parsedDate(value: string | null | undefined): Date | undefined {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

export function catalogEntries(
  publications: CatalogPublication[],
  siteUrl: string,
): MetadataRoute.Sitemap {
  return publications.map((publication) => ({
    url: `${siteUrl}/catalogo/${publication.id}`,
    lastModified: parsedDate(publication.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.7,
  }))
}

/**
 * Every book in the catalog, page by page. Never throws: a sitemap that
 * fails takes the whole route with it, while a short one is survivable and
 * the next revalidation repairs it.
 */
export async function fetchCatalogPublications(
  endpoint: string,
): Promise<CatalogPublication[]> {
  const publications: CatalogPublication[] = []

  for (let page = 1; page <= MAX_PAGES; page++) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...clientInfoHeaders('server') },
        body: JSON.stringify({
          query: CATALOG_QUERY,
          variables: { pagination: { page, limit: PAGE_SIZE } },
        }),
      })

      const body = (await response.json()) as {
        data?: {
          publications: { items: CatalogPublication[]; totalPages: number }
        }
      }

      const answered = body.data?.publications
      if (!answered) break

      publications.push(...answered.items)
      if (page >= answered.totalPages) break
    } catch {
      break
    }
  }

  return publications
}
