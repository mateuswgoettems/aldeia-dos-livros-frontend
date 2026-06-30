import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CopyList } from './CopyList'

const mockUpdateCopy = vi.fn()
const mockRemoveCopy = vi.fn()

vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apollo/client')>()
  return {
    ...actual,
    useMutation: vi.fn((doc) => {
      const name = doc?.definitions?.[0]?.name?.value ?? ''
      if (name.includes('Update')) return [mockUpdateCopy, { loading: false }]
      return [mockRemoveCopy, { loading: false }]
    }),
  }
})

const mockCopies = [
  { id: 1, publicationId: 10, status: 'AVAILABLE' as const, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 2, publicationId: 10, status: 'BORROWED' as const, createdAt: '2024-01-02T00:00:00Z', updatedAt: '2024-01-02T00:00:00Z' },
]

describe('CopyList', () => {
  beforeEach(() => {
    mockUpdateCopy.mockClear()
    mockRemoveCopy.mockClear()
  })

  it('renders all copies with status badges', () => {
    render(<CopyList copies={mockCopies} publicationId={10} />)
    expect(screen.getByText('Available')).toBeInTheDocument()
    expect(screen.getByText('Borrowed')).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(3)
  })

  it('shows empty state when no copies', () => {
    render(<CopyList copies={[]} publicationId={10} />)
    expect(screen.getByText(/no copies yet/i)).toBeInTheDocument()
  })

  it('shows edit controls when edit button is clicked', () => {
    render(<CopyList copies={mockCopies} publicationId={10} />)
    const editButtons = screen.getAllByRole('button', { name: /edit/i })
    fireEvent.click(editButtons[0])
    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
  })

  it('cancels edit and restores row view', () => {
    render(<CopyList copies={mockCopies} publicationId={10} />)
    const editButtons = screen.getAllByRole('button', { name: /edit/i })
    fireEvent.click(editButtons[0])
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }))
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.getByText('Available')).toBeInTheDocument()
  })
})
