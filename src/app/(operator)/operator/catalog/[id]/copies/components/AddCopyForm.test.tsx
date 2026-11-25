import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AddCopyForm } from './AddCopyForm'

const refresh = vi.fn()
const createCopy = vi.fn()

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }))
vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apollo/client')>()
  return { ...actual, useMutation: vi.fn(() => [createCopy, { loading: false }]) }
})

describe('AddCopyForm', () => {
  it('refreshes the route after a successful create', async () => {
    createCopy.mockResolvedValue({ data: {} })
    render(<AddCopyForm publicationId={1} />)
    fireEvent.click(screen.getByRole('button', { name: /add copy/i }))
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1))
  })

  it('does not refresh and shows the error when create fails', async () => {
    refresh.mockClear()
    createCopy.mockRejectedValue(new Error('boom'))
    render(<AddCopyForm publicationId={1} />)
    fireEvent.click(screen.getByRole('button', { name: /add copy/i }))
    expect(await screen.findByText('boom')).toBeInTheDocument()
    expect(refresh).not.toHaveBeenCalled()
  })
})
