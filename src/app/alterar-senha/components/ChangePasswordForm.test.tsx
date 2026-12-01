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

  async function submitValidForm() {
    const user = userEvent.setup()
    render(<ChangePasswordForm />)

    await user.type(screen.getByLabelText('Senha atual'), 'Temp@123')
    await user.type(screen.getByLabelText('Nova senha'), 'MinhaNova@1')
    await user.type(screen.getByLabelText('Confirmar nova senha'), 'MinhaNova@1')
    await user.click(screen.getByRole('button', { name: /salvar/i }))
  }

  const expired = {
    ok: false,
    status: 401,
    json: () => Promise.resolve({ error: 'Sua sessão expirou. Entre novamente.' }),
  } as Response

  it('refreshes the session and retries once when the access token expired', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(expired)
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ accessToken: 'new' }) } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ok: true, entityType: 'user' }),
      } as Response)
    global.fetch = fetchMock

    await submitValidForm()

    await waitFor(() => expect(assignMock).toHaveBeenCalledWith('/minha-area'))
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/api/auth/change-password',
      '/api/auth/refresh',
      '/api/auth/change-password',
    ])
    expect((fetchMock.mock.calls[1] as [string, RequestInit])[1].method).toBe('POST')
  })

  it('shows the error when the refresh fails', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(expired)
      .mockResolvedValueOnce({ ok: false, status: 401, json: () => Promise.resolve({}) } as Response)
    global.fetch = fetchMock

    await submitValidForm()

    expect(await screen.findByRole('alert')).toHaveTextContent('Sua sessão expirou')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(assignMock).not.toHaveBeenCalled()
  })

  it('shows a fallback message when the error body is not JSON', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      json: () => Promise.reject(new SyntaxError('Unexpected token <')),
    } as Response)

    await submitValidForm()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível alterar a senha')
    await waitFor(() => expect(screen.getByRole('button', { name: /salvar/i })).not.toBeDisabled())
    expect(assignMock).not.toHaveBeenCalled()
  })

  it('shows a connection message when the request fails', async () => {
    global.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))

    await submitValidForm()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível conectar')
    await waitFor(() => expect(screen.getByRole('button', { name: /salvar/i })).not.toBeDisabled())
    expect(assignMock).not.toHaveBeenCalled()
  })
})
