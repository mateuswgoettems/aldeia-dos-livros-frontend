import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { CatalogClient } from './CatalogClient'

const publications = [
  {
    id: 1,
    title: 'Dom Casmurro',
    authors: [{ id: 1, name: 'Machado de Assis' }],
    publicationType: { id: 1, description: 'Livro' },
    publicationYear: 1899,
    isbn: null,
    coverUrl: null,
    availableCopies: 2,
    totalCopies: 3,
  },
  {
    id: 2,
    title: 'A Hora da Estrela',
    authors: [{ id: 2, name: 'Clarice Lispector' }],
    publicationType: { id: 1, description: 'Livro' },
    publicationYear: 1977,
    isbn: null,
    coverUrl: null,
    availableCopies: 1,
    totalCopies: 2,
  },
]

describe('CatalogClient', () => {
  afterEach(cleanup)

  it('renders every publication by default', () => {
    render(<CatalogClient publications={publications} />)

    expect(screen.getByText('Dom Casmurro')).toBeInTheDocument()
    expect(screen.getByText('A Hora da Estrela')).toBeInTheDocument()
  })

  it('applies the initial query from the home search', () => {
    render(<CatalogClient publications={publications} initialQuery="dom" />)

    expect(screen.getByText('Dom Casmurro')).toBeInTheDocument()
    expect(screen.queryByText('A Hora da Estrela')).not.toBeInTheDocument()
  })

  it('matches authors through the initial query too', () => {
    render(<CatalogClient publications={publications} initialQuery="clarice" />)

    expect(screen.getByText('A Hora da Estrela')).toBeInTheDocument()
    expect(screen.queryByText('Dom Casmurro')).not.toBeInTheDocument()
  })
})
