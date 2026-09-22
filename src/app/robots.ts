import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

/**
 * The operator panel and the reader's own area are behind a login and have
 * nothing to offer a crawler; the auth routes even less. Everything else —
 * the catalog — is what this site is for.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/operator', '/minha-area', '/alterar-senha', '/api/'],
    },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  }
}
