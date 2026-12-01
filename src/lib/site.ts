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
  /** Shown where the full name does not fit, like the navbar. */
  shortName: 'Aldeia dos',
  description:
    'Biblioteca comunitária: navegue pelo acervo, veja o que está disponível e acompanhe seus empréstimos.',
  /** The line under the name in the footer. */
  tagline:
    'Um espaço de cultura, conhecimento e acolhimento para leitores de todas as idades.',
  locale: 'pt_BR',
  url: resolveSiteUrl(),
  contact: {
    address: 'Rua das Letras, 42',
    addressComplement: 'Centro — São Paulo, SP',
    phone: '(11) 3456-7890',
    email: 'contato@aldeiadoslivros.com.br',
  },
  /** Each line as the footer shows it; an empty list hides the block. */
  openingHours: [
    'Seg – Sex: 8h às 20h',
    'Sábado: 9h às 17h',
    'Domingo: Fechado',
  ],
} as const
