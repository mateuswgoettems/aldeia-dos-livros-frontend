import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UsersTable } from './UsersTable'

const { setActiveMock, removeMock, updateMock } = vi.hoisted(() => ({
  setActiveMock: vi.fn(),
  removeMock: vi.fn(),
  updateMock: vi.fn(),
}))

vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apollo/client')>()
  const mocks: Record<string, ReturnType<typeof vi.fn>> = {
    SetUserActive: setActiveMock,
    RemoveUser: removeMock,
    UpdateUser: updateMock,
  }
  return {
    ...actual,
    useMutation: (doc: { definitions: { name?: { value: string } }[] }) => {
      const name = doc.definitions[0]?.name?.value ?? ''
      return [mocks[name] ?? vi.fn(), { loading: false }]
    },
  }
})

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}))

const users = [
  {
    id: 1,
    cpf: '000.000.000-00',
    matricula: 'A001',
    fullName: 'Ada Lovelace',
    username: 'ada',
    email: 'ada@aldeia.dev',
    role: 'STUDENT' as const,
    active: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 2,
    cpf: '111.111.111-11',
    matricula: 'A002',
    fullName: 'Grace Hopper',
    username: 'grace',
    email: 'grace@aldeia.dev',
    role: 'PROFESSOR' as const,
    active: false,
    createdAt: '2026-01-02T00:00:00.000Z',
  },
]

describe('UsersTable', () => {
  beforeEach(() => {
    setActiveMock.mockReset().mockResolvedValue({ data: {} })
    removeMock.mockReset().mockResolvedValue({ data: {} })
    updateMock.mockReset().mockResolvedValue({ data: {} })
  })

  afterEach(cleanup)

  it('renders one row per user', () => {
    render(<UsersTable users={users} />)

    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument()
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument()
  })

  it('shows Revogar for active users and Reativar for revoked ones', () => {
    render(<UsersTable users={users} />)

    expect(screen.getByRole('button', { name: 'Revogar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reativar' })).toBeInTheDocument()
  })

  it('revokes an active user', async () => {
    const user = userEvent.setup()
    render(<UsersTable users={users} />)

    await user.click(screen.getByRole('button', { name: 'Revogar' }))

    await waitFor(() =>
      expect(setActiveMock).toHaveBeenCalledWith({
        variables: { id: 1, active: false },
      }),
    )
  })

  it('reactivates a revoked user', async () => {
    const user = userEvent.setup()
    render(<UsersTable users={users} />)

    await user.click(screen.getByRole('button', { name: 'Reativar' }))

    await waitFor(() =>
      expect(setActiveMock).toHaveBeenCalledWith({
        variables: { id: 2, active: true },
      }),
    )
  })

  it('deletes after the inline confirmation', async () => {
    const user = userEvent.setup()
    render(<UsersTable users={users} />)

    await user.click(screen.getAllByRole('button', { name: 'Excluir' })[0])
    expect(screen.getByText('Excluir?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sim' }))

    await waitFor(() =>
      expect(removeMock).toHaveBeenCalledWith({ variables: { id: 1 } }),
    )
  })

  it('does not delete when the confirmation is dismissed', async () => {
    const user = userEvent.setup()
    render(<UsersTable users={users} />)

    await user.click(screen.getAllByRole('button', { name: 'Excluir' })[0])
    await user.click(screen.getByRole('button', { name: 'Não' }))

    expect(removeMock).not.toHaveBeenCalled()
  })

  it('resets the password with a generated provisional password and shows it once', async () => {
    const user = userEvent.setup()
    render(<UsersTable users={users} />)

    await user.click(screen.getAllByRole('button', { name: 'Redefinir senha' })[0])
    expect(screen.getByText('Redefinir senha?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sim' }))

    await waitFor(() => expect(updateMock).toHaveBeenCalled())
    const { variables } = updateMock.mock.calls[0][0] as {
      variables: { id: number; input: { password: string; mustChangePassword: boolean } }
    }
    expect(variables.id).toBe(1)
    expect(variables.input.mustChangePassword).toBe(true)
    expect(variables.input.password).toHaveLength(12)

    const panel = await screen.findByRole('status')
    expect(panel).toHaveTextContent(variables.input.password)
    expect(panel).toHaveTextContent(/Ada Lovelace/)
  })

  it('does not reset the password when the confirmation is dismissed', async () => {
    const user = userEvent.setup()
    render(<UsersTable users={users} />)

    await user.click(screen.getAllByRole('button', { name: 'Redefinir senha' })[0])
    await user.click(screen.getByRole('button', { name: 'Não' }))

    expect(updateMock).not.toHaveBeenCalled()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows the backend error when the reset fails', async () => {
    updateMock.mockRejectedValue(new Error('User #1 not found'))
    const user = userEvent.setup()
    render(<UsersTable users={users} />)

    await user.click(screen.getAllByRole('button', { name: 'Redefinir senha' })[0])
    await user.click(screen.getByRole('button', { name: 'Sim' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/not found/)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows the backend error when deletion is blocked', async () => {
    removeMock.mockRejectedValue(new Error('User #1 has open loans; register the return first'))
    const user = userEvent.setup()
    render(<UsersTable users={users} />)

    await user.click(screen.getAllByRole('button', { name: 'Excluir' })[0])
    await user.click(screen.getByRole('button', { name: 'Sim' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/open loans/)
  })
})
