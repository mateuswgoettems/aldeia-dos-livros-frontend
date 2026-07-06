import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChangePasswordForm } from './ChangePasswordForm'

const assignMock = vi.fn()

describe('ChangePasswordForm', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    assignMock.mockClear()
    // Full-page navigation is required after the auth cookies change; the
    // client router may hold RSC payloads prefetched with the old cookie.
    vi.stubGlobal('location', { ...window.location, assign: assignMock })
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, entityType: 'user' }),
    } as Response)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    global.fetch = originalFetch
  })

  it('renders the three password fields', () => {
    render(<ChangePasswordForm />)

    expect(screen.getByLabelText('Senha atual')).toBeInTheDocument()
    expect(screen.getByLabelText('Nova senha')).toBeInTheDocument()
    expect(screen.getByLabelText('Confirmar nova senha')).toBeInTheDocument()
  })

  it('shows validation errors without calling the API', async () => {
    const user = userEvent.setup()
    render(<ChangePasswordForm />)

    await user.type(screen.getByLabelText('Senha atual'), 'Temp@123')
    await user.type(screen.getByLabelText('Nova senha'), 'MinhaNova@1')
    await user.type(screen.getByLabelText('Confirmar nova senha'), 'Diferente@1')
    await user.click(screen.getByRole('button', { name: /salvar/i }))

    expect(await screen.findByText('As senhas não conferem')).toBeInTheDocument()
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('posts to the change-password endpoint and navigates to minha-area', async () => {
    const user = userEvent.setup()
    render(<ChangePasswordForm />)

    await user.type(screen.getByLabelText('Senha atual'), 'Temp@123')
    await user.type(screen.getByLabelText('Nova senha'), 'MinhaNova@1')
    await user.type(screen.getByLabelText('Confirmar nova senha'), 'MinhaNova@1')
    await user.click(screen.getByRole('button', { name: /salvar/i }))

    await waitFor(() => expect(assignMock).toHaveBeenCalledWith('/minha-area'))

    const [url, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/api/auth/change-password')
    expect(JSON.parse(init.body as string)).toEqual({
      currentPassword: 'Temp@123',
      newPassword: 'MinhaNova@1',
    })
  })

  it('shows the server error when the current password is wrong', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'Invalid current password' }),
    } as Response)

    const user = userEvent.setup()
    render(<ChangePasswordForm />)

    await user.type(screen.getByLabelText('Senha atual'), 'Errada@123')
    await user.type(screen.getByLabelText('Nova senha'), 'MinhaNova@1')
    await user.type(screen.getByLabelText('Confirmar nova senha'), 'MinhaNova@1')
    await user.click(screen.getByRole('button', { name: /salvar/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid current password')
    expect(assignMock).not.toHaveBeenCalled()
  })
})
