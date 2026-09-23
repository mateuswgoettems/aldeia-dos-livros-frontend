import { describe, it, expect } from 'vitest'
import { bookDescription, bookJsonLd, jsonLdHtml } from './book'
import { site } from '@/lib/site'

const machado = {
  id: 3,
  title: 'Dom Casmurro',
  publicationYear: 1899,
  isbn: '9788535910663',
  publisher: 'Companhia das Letras',
  coverUrl: 'https://cdn.test/dom-casmurro.jpg',
  authors: [{ name: 'Machado de Assis' }],
  publicationType: { description: 'Livro' },
}

describe('bookDescription', () => {
  it('reads like a sentence a person would write', () => {
    // The site's name comes from the config: renaming it should not break a
    // test about how a sentence reads.
    expect(bookDescription(machado)).toBe(
      `Dom Casmurro, de Machado de Assis (1899). Livro do acervo da ${site.name} — veja a disponibilidade e reserve seu exemplar.`,
    )
  })

  it('says so when the book has no author on record', () => {
    expect(bookDescription({ ...machado, authors: [] })).toContain(
      'Dom Casmurro (1899).',
    )
  })

  it('names every author when there is more than one', () => {
    const description = bookDescription({
      ...machado,
      authors: [{ name: 'Ana' }, { name: 'Bruno' }],
    })

    expect(description).toContain('de Ana e Bruno')
  })

  it('falls back to a generic kind when the type is missing', () => {
    expect(bookDescription({ ...machado, publicationType: null })).toContain(
      'Publicação do acervo',
    )
  })
})

describe('bookJsonLd', () => {
  it('describes the book the way a search engine reads one', () => {
    const jsonLd = bookJsonLd(machado, 'https://aldeia.dev/catalogo/3')

    expect(jsonLd).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Book',
      name: 'Dom Casmurro',
      url: 'https://aldeia.dev/catalogo/3',
      isbn: '9788535910663',
      datePublished: '1899',
      inLanguage: 'pt-BR',
      image: 'https://cdn.test/dom-casmurro.jpg',
      author: [{ '@type': 'Person', name: 'Machado de Assis' }],
      publisher: { '@type': 'Organization', name: 'Companhia das Letras' },
    })
  })

  it('leaves out what the record does not have, rather than emitting empty fields', () => {
    const jsonLd = bookJsonLd(
      { ...machado, isbn: null, publisher: null, coverUrl: null, authors: [] },
      'https://aldeia.dev/catalogo/3',
    )

    expect(jsonLd).not.toHaveProperty('isbn')
    expect(jsonLd).not.toHaveProperty('publisher')
    expect(jsonLd).not.toHaveProperty('image')
    expect(jsonLd).not.toHaveProperty('author')
  })
})

describe('jsonLdHtml', () => {
  const breakout = '</script><img src=x onerror=alert(1)>'

  it('cannot be used to close the script tag it sits in', () => {
    // Titles and author names are typed by an operator, and this ends up
    // inside <script> on a public page: unescaped, it is stored XSS.
    const html = jsonLdHtml(
      bookJsonLd({ ...machado, title: breakout }, 'https://aldeia.dev/catalogo/3'),
    )

    expect(html).not.toContain('</script>')
    expect(html).not.toContain('<img')
    expect(html).toContain('\\u003c')
  })

  it('still describes the same book after escaping', () => {
    const parsed = JSON.parse(
      jsonLdHtml(
        bookJsonLd({ ...machado, title: breakout }, 'https://aldeia.dev/catalogo/3'),
      ),
    ) as { name: string }

    expect(parsed.name).toBe(breakout)
  })
})
