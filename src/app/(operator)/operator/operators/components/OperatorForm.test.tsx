import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { OperatorForm } from './OperatorForm'

const mutateMock = vi.fn()
const pushMock = vi.fn()

vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apollo/client')>()
  return {
    ...actual,
    useMutation: vi.fn(() => [mutateMock, { loading: false }]),
  }
})

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, refresh: vi.fn(), back: vi.fn() }),
}))

describe('OperatorForm', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('shows the error and stays put when create rejects', async () => {
    mutateMock.mockRejectedValueOnce(new Error('Email already in use'))
    const user = userEvent.setup()
    render(<OperatorForm mode="create" />)

    await user.type(screen.getByPlaceholderText('Full name'), 'Ada Lovelace')
    await user.type(screen.getByPlaceholderText('username'), 'ada')
    await user.type(screen.getByPlaceholderText('email@example.com'), 'ada@aldeia.dev')
    await user.type(screen.getByPlaceholderText('••••••••'), 'Manual@123')
    await user.click(screen.getByRole('button', { name: /create operator/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email already in use')
    expect(pushMock).not.toHaveBeenCalled()
  })
})
