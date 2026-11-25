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

const pushMock = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, refresh: vi.fn(), back: vi.fn() }),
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
    pushMock.mockClear()
  })

  afterEach(() => {
    cleanup()
  })

  it('shows the error and stays put when the mutation rejects', async () => {
    mutateMock.mockRejectedValueOnce(new Error('Email already in use'))
    const user = userEvent.setup()
    render(<UserForm />)

    await fillRequiredFields(user)
    await user.type(screen.getByLabelText('Password'), 'Manual@123')
    await user.click(screen.getByRole('button', { name: /create user/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email already in use')
    expect(pushMock).not.toHaveBeenCalled()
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

describe('UserForm edit mode', () => {
  const existingUser = {
    id: 7,
    cpf: '000.000.000-00',
    matricula: 'A007',
    fullName: 'Grace Hopper',
    username: 'grace',
    email: 'grace@aldeia.dev',
    role: 'PROFESSOR' as const,
    phone: '5198888888',
  }

  beforeEach(() => {
    mutateMock.mockClear()
  })

  afterEach(() => {
    cleanup()
  })

  it('prefills the fields and hides password controls', () => {
    render(<UserForm mode="edit" user={existingUser} />)

    expect(screen.getByLabelText('Full Name')).toHaveValue('Grace Hopper')
    expect(screen.getByLabelText('Email')).toHaveValue('grace@aldeia.dev')
    expect(screen.getByLabelText('Role')).toHaveValue('PROFESSOR')
    expect(screen.queryByLabelText('Password')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /generate/i })).not.toBeInTheDocument()
  })

  it('submits the updated fields via UpdateUser', async () => {
    const user = userEvent.setup()
    render(<UserForm mode="edit" user={existingUser} />)

    await user.clear(screen.getByLabelText('Full Name'))
    await user.type(screen.getByLabelText('Full Name'), 'Grace B. Hopper')
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => expect(mutateMock).toHaveBeenCalled())
    const { variables } = mutateMock.mock.calls[0][0] as {
      variables: { id: number; input: Record<string, unknown> }
    }
    expect(variables.id).toBe(7)
    expect(variables.input.fullName).toBe('Grace B. Hopper')
    expect(variables.input.password).toBeUndefined()
    expect(variables.input.mustChangePassword).toBeUndefined()
  })

  it('sends phone: null when the phone is cleared', async () => {
    const user = userEvent.setup()
    render(<UserForm mode="edit" user={existingUser} />)

    await user.clear(screen.getByLabelText('Phone'))
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => expect(mutateMock).toHaveBeenCalled())
    const { variables } = mutateMock.mock.calls[0][0] as { variables: { input: Record<string, unknown> } }
    expect(variables.input.phone).toBeNull()
  })
})
