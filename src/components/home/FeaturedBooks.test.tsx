import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { FeaturedBooks, type FeaturedBook } from './FeaturedBooks'

const books: FeaturedBook[] = [
  {
    id: 1,
    title: 'Dom Casmurro',
    author: 'Machado de Assis',
    year: 1899,
    coverUrl: null,
    available: true,
  },
  {
    id: 2,
    title: 'A Hora da Estrela',
    author: 'Clarice Lispector',
    year: 1977,
    coverUrl: null,
    available: false,
  },
]

describe('FeaturedBooks', () => {
  afterEach(cleanup)

  it('renders title, author and year for each book', () => {
    render(<FeaturedBooks books={books} />)

    expect(screen.getByText('Dom Casmurro')).toBeInTheDocument()
    expect(screen.getByText('Machado de Assis')).toBeInTheDocument()
    expect(screen.getByText('1899')).toBeInTheDocument()
    expect(screen.getByText('A Hora da Estrela')).toBeInTheDocument()
  })

  it('links each card to the catalog detail page', () => {
    render(<FeaturedBooks books={books} />)

    expect(screen.getByRole('link', { name: /dom casmurro/i })).toHaveAttribute(
      'href',
      '/catalogo/1',
    )
  })

  it('shows availability badges', () => {
    render(<FeaturedBooks books={books} />)

    expect(screen.getByText('Disponível')).toBeInTheDocument()
    expect(screen.getByText('Emprestado')).toBeInTheDocument()
  })

  it('shows an empty-state message when there are no books', () => {
    render(<FeaturedBooks books={[]} />)

    expect(screen.getByText('Nenhuma obra disponível no momento.')).toBeInTheDocument()
  })
})
