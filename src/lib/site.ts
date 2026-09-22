/**
 * Everything about *this* deployment that is not code: the name on the tab,
 * the sentence a search result shows, the address canonical links point at.
 *
 * It lives in one file so the next library — or bookshop — changes these and
 * nothing else.
 */

type SiteEnv = Record<string, string | undefined>

export function resolveSiteUrl(env: SiteEnv = process.env): string {
  const configured =
    env.NEXT_PUBLIC_SITE_URL ||
    // The production domain, not the per-deployment one: previews would
    // otherwise publish canonical URLs pointing at themselves.
    env.VERCEL_PROJECT_PRODUCTION_URL ||
    env.VERCEL_URL

  if (!configured) return 'http://localhost:3000'

  const withScheme = /^https?:\/\//.test(configured)
    ? configured
    : `https://${configured}`

  return withScheme.replace(/\/+$/, '')
}

export const site = {
  name: 'Aldeia dos Livros',
  shortName: 'Aldeia',
  description:
    'Biblioteca comunitária: navegue pelo acervo, veja o que está disponível e acompanhe seus empréstimos.',
  locale: 'pt_BR',
  url: resolveSiteUrl(),
} as const
