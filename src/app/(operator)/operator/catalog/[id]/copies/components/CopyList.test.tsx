import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CopyList } from './CopyList'

const copies = [
  { id: 1, code: '00001', status: 'AVAILABLE', publicationId: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 2, code: '00002', status: 'BORROWED', publicationId: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
]

vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apollo/client')>()
  return {
    ...actual,
    useMutation: vi.fn(() => [vi.fn(), { loading: false }]),
  }
})

describe('CopyList', () => {
  it('renders all copies', () => {
    render(<CopyList copies={copies} publicationId={1} />)
    expect(screen.getAllByRole('row').length).toBe(copies.length + 1) // +1 for header
  })

  it('shows AVAILABLE status badge', () => {
    render(<CopyList copies={copies} publicationId={1} />)
    expect(screen.getByText('Disponível')).toBeInTheDocument()
  })

  it('shows BORROWED status badge', () => {
    render(<CopyList copies={copies} publicationId={1} />)
    expect(screen.getByText('Emprestado')).toBeInTheDocument()
  })

  it('renders empty state when no copies', () => {
    render(<CopyList copies={[]} publicationId={1} />)
    expect(screen.getByText('Nenhum exemplar cadastrado.')).toBeInTheDocument()
  })
})
