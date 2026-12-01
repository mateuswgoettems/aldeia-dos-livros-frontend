import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { CopyList } from './CopyList'

const copies = [
  { id: 1, code: '00001', status: 'AVAILABLE', publicationId: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 2, code: '00002', status: 'BORROWED', publicationId: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
]

const refresh = vi.fn()
const updateCopy = vi.fn()

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }))
vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apollo/client')>()
  return {
    ...actual,
    useMutation: vi.fn(() => [updateCopy, { loading: false }]),
  }
})

describe('CopyList', () => {
  it('renders all copies', () => {
    render(<CopyList copies={copies} />)
    expect(screen.getAllByRole('row').length).toBe(copies.length + 1) // +1 for header
  })

  it('shows AVAILABLE status badge', () => {
    render(<CopyList copies={copies} />)
    expect(screen.getByText('Disponível')).toBeInTheDocument()
  })

  it('shows BORROWED status badge', () => {
    render(<CopyList copies={copies} />)
    expect(screen.getByText('Emprestado')).toBeInTheDocument()
  })

  it('renders empty state when no copies', () => {
    render(<CopyList copies={[]} />)
    expect(screen.getByText('Nenhum exemplar cadastrado.')).toBeInTheDocument()
  })

  it('refreshes the route after a status change succeeds', async () => {
    updateCopy.mockResolvedValue({ data: {} })
    render(<CopyList copies={copies} />)
    fireEvent.click(screen.getByRole('button', { name: 'Em manutenção' }))
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1))
  })

  it('shows an error when the update rejects', async () => {
    refresh.mockClear()
    updateCopy.mockRejectedValue(new Error('falhou'))
    render(<CopyList copies={copies} />)
    fireEvent.click(screen.getByRole('button', { name: 'Em manutenção' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('falhou')
    expect(refresh).not.toHaveBeenCalled()
  })
})
