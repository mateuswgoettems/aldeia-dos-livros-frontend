import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CatalogClient } from './CatalogClient'

const pushMock = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, refresh: vi.fn() }),
}))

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
    availableCopies: 0,
    totalCopies: 2,
  },
]

const baseProps = {
  publications,
  publicationTypes: [{ id: 1, description: 'Livro' }],
  total: 2,
  currentPage: 1,
  totalPages: 1,
  initialQuery: '',
  initialIsbn: '',
  initialTypeId: null,
}

describe('CatalogClient', () => {
  beforeEach(() => pushMock.mockClear())
  afterEach(cleanup)

  it('renders every publication received from the server', () => {
    render(<CatalogClient {...baseProps} />)

    expect(screen.getByText('Dom Casmurro')).toBeInTheDocument()
    expect(screen.getByText('A Hora da Estrela')).toBeInTheDocument()
  })

  it('seeds the search input with the initial query from the URL', () => {
    render(<CatalogClient {...baseProps} initialQuery="dom" />)

    expect(screen.getByRole('textbox')).toHaveValue('dom')
  })

  it('submitting the search navigates with the q param', async () => {
    const user = userEvent.setup()
    render(<CatalogClient {...baseProps} />)

    await user.type(screen.getByRole('textbox'), 'estrela')
    await user.keyboard('{Enter}')

    expect(pushMock).toHaveBeenCalledWith('/catalogo?q=estrela')
  })
})
