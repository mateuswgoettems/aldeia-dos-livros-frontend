import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'
import {
  catalogEntries,
  fetchCatalogPublications,
} from '@/lib/seo/catalog-sitemap'

// Rebuilt hourly. The catalog changes when an operator adds a book, which is
// not often enough to justify asking the API on every crawl.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const endpoint =
    process.env.GRAPHQL_INTERNAL_URL ?? process.env.NEXT_PUBLIC_GRAPHQL_URL

  // Deliberately a plain fetch rather than the Apollo helper: that one reads
  // the visitor's cookie, which would make this render per request and carry
  // a token into a public document.
  const publications = endpoint ? await fetchCatalogPublications(endpoint) : []

  return [
    {
      url: site.url,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${site.url}/catalogo`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    ...catalogEntries(publications, site.url),
  ]
}
