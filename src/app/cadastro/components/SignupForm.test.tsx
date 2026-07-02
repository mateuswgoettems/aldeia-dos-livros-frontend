import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SignupForm } from './SignupForm'

const pushMock = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, refresh: vi.fn() }),
}))

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('CPF'), '000.000.000-00')
  await user.type(screen.getByLabelText('Nome completo'), 'Ada Lovelace')
  await user.type(screen.getByLabelText('Nome de usuário'), 'ada')
  await user.type(screen.getByLabelText('Email'), 'ada@aldeia.dev')
  await user.type(screen.getByLabelText('Senha'), 'Secure@1')
  await user.type(screen.getByLabelText('Confirmar senha'), 'Secure@1')
}

describe('SignupForm', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    pushMock.mockClear()
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, entityType: 'user' }),
    } as Response)
  })

  afterEach(() => {
    cleanup()
    global.fetch = originalFetch
  })

  it('renders all fields including the optional phone', () => {
    render(<SignupForm />)

    for (const label of ['CPF', 'Nome completo', 'Nome de usuário', 'Email', 'Senha', 'Confirmar senha', 'Telefone (opcional)']) {
      expect(screen.getByLabelText(label)).toBeInTheDocument()
    }
  })

  it('shows the mismatch error without calling the API', async () => {
    const user = userEvent.setup()
    render(<SignupForm />)

    await fillForm(user)
    await user.clear(screen.getByLabelText('Confirmar senha'))
    await user.type(screen.getByLabelText('Confirmar senha'), 'Diferente@1')
    await user.click(screen.getByRole('button', { name: /criar conta/i }))

    expect(await screen.findByText('As senhas não conferem')).toBeInTheDocument()
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('posts to the signup endpoint without confirmPassword and navigates to minha-area', async () => {
    const user = userEvent.setup()
    render(<SignupForm />)

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: /criar conta/i }))

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith('/minha-area'))

    const [url, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/api/auth/signup')
    const body = JSON.parse(init.body as string) as Record<string, unknown>
    expect(body.confirmPassword).toBeUndefined()
    expect(body).toMatchObject({
      cpf: '000.000.000-00',
      fullName: 'Ada Lovelace',
      username: 'ada',
      email: 'ada@aldeia.dev',
      password: 'Secure@1',
    })
  })

  it('shows the server error on rejection', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'Email, CPF or username already in use' }),
    } as Response)

    const user = userEvent.setup()
    render(<SignupForm />)

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: /criar conta/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/already in use/)
    expect(pushMock).not.toHaveBeenCalled()
  })
})
