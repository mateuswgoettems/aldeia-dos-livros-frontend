import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UserForm } from './UserForm'

const mutateMock = vi.fn().mockResolvedValue({ data: { createUser: { id: 1 } } })

vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apollo/client')>()
  return {
    ...actual,
    useMutation: vi.fn(() => [mutateMock, { loading: false }]),
  }
})

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), back: vi.fn() }),
}))

async function fillRequiredFields(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('CPF'), '000.000.000-00')
  await user.type(screen.getByLabelText('Matrícula'), 'A001')
  await user.type(screen.getByLabelText('Full Name'), 'Ada Lovelace')
  await user.type(screen.getByLabelText('Username'), 'ada')
  await user.type(screen.getByLabelText('Email'), 'ada@aldeia.dev')
}

describe('UserForm', () => {
  beforeEach(() => {
    mutateMock.mockClear()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders all fields', () => {
    render(<UserForm />)

    for (const label of ['CPF', 'Matrícula', 'Full Name', 'Username', 'Email', 'Password', 'Role', 'Phone']) {
      expect(screen.getByLabelText(label)).toBeInTheDocument()
    }
  })

  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup()
    render(<UserForm />)

    await user.click(screen.getByRole('button', { name: /create user/i }))

    expect(await screen.findByText('CPF is required')).toBeInTheDocument()
    expect(mutateMock).not.toHaveBeenCalled()
  })

  it('generate fills the password field with a visible valid password', async () => {
    const user = userEvent.setup()
    render(<UserForm />)

    await user.click(screen.getByRole('button', { name: /generate/i }))

    const password = screen.getByLabelText('Password') as HTMLInputElement
    expect(password.value).toHaveLength(12)
    expect(password.type).toBe('text')
  })

  it('submits mustChangePassword=true when the password was generated', async () => {
    const user = userEvent.setup()
    render(<UserForm />)

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: /generate/i }))
    await user.click(screen.getByRole('button', { name: /create user/i }))

    await waitFor(() => expect(mutateMock).toHaveBeenCalled())
    expect(mutateMock.mock.calls[0][0].variables.input.mustChangePassword).toBe(true)
  })

  it('submits mustChangePassword=false when the password was typed manually', async () => {
    const user = userEvent.setup()
    render(<UserForm />)

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: /generate/i }))
    await user.clear(screen.getByLabelText('Password'))
    await user.type(screen.getByLabelText('Password'), 'Manual@123')
    await user.click(screen.getByRole('button', { name: /create user/i }))

    await waitFor(() => expect(mutateMock).toHaveBeenCalled())
    expect(mutateMock.mock.calls[0][0].variables.input.mustChangePassword).toBe(false)
  })
})
