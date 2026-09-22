import { site } from '@/lib/site'

export type SeoBook = {
  title: string
  publicationYear?: number | null
  isbn?: string | null
  publisher?: string | null
  coverUrl?: string | null
  authors?: { name: string }[] | null
  publicationType?: { description: string } | null
}

function authorList(book: SeoBook): string | null {
  const names = book.authors?.map((author) => author.name).filter(Boolean) ?? []
  if (names.length === 0) return null
  if (names.length === 1) return names[0]
  return `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`
}

/** The sentence a search result shows under the title. */
export function bookDescription(book: SeoBook): string {
  const authors = authorList(book)
  const year = book.publicationYear ? ` (${book.publicationYear})` : ''
  const opening = authors
    ? `${book.title}, de ${authors}${year}.`
    : `${book.title}${year}.`
  const kind = book.publicationType?.description ?? 'Publicação'

  return `${opening} ${kind} do acervo da ${site.name} — veja a disponibilidade e reserve seu exemplar.`
}

/**
 * schema.org/Book, so a result can carry the author, the year and the cover
 * instead of a bare link. Fields the record does not have are left out
 * entirely: an empty value says something false.
 */
export function bookJsonLd(book: SeoBook, url: string): Record<string, unknown> {
  const authors = book.authors?.filter((author) => author.name) ?? []

  return {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.title,
    url,
    inLanguage: 'pt-BR',
    ...(book.publicationYear
      ? { datePublished: String(book.publicationYear) }
      : {}),
    ...(book.isbn ? { isbn: book.isbn } : {}),
    ...(book.coverUrl ? { image: book.coverUrl } : {}),
    ...(authors.length > 0
      ? {
          author: authors.map((author) => ({
            '@type': 'Person',
            name: author.name,
          })),
        }
      : {}),
    ...(book.publisher
      ? { publisher: { '@type': 'Organization', name: book.publisher } }
      : {}),
  }
}

/**
 * Serialises the JSON-LD for a <script> tag. JSON.stringify alone is not
 * enough: a "</script>" inside any value — a title or an author name, typed
 * by an operator — would close the tag and turn the rest into markup the
 * browser executes. Escaping "<" is what the Next.js docs prescribe.
 */
export function jsonLdHtml(jsonLd: Record<string, unknown>): string {
  return JSON.stringify(jsonLd).replace(/</g, '\\u003c')
}
