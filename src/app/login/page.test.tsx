import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from './page'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))

async function submit() {
  const user = userEvent.setup()
  render(<LoginPage />)
  await user.type(screen.getByLabelText('Email'), 'ada@aldeia.dev')
  await user.type(screen.getByLabelText('Senha'), 'Secure@1')
  await user.click(screen.getByRole('button', { name: /entrar/i }))
}

describe('LoginPage', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    vi.stubGlobal('location', { ...window.location, assign: vi.fn() })
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    global.fetch = originalFetch
  })

  it('shows the server error', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'Email ou senha incorretos.' }),
    } as Response)

    await submit()

    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou senha incorretos.')
  })

  it('shows a fallback message when the error body is not JSON', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      json: () => Promise.reject(new SyntaxError('Unexpected token <')),
    } as Response)

    await submit()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível entrar')
    await waitFor(() => expect(screen.getByRole('button', { name: /entrar/i })).not.toBeDisabled())
  })

  it('shows a connection message when the request fails', async () => {
    global.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))

    await submit()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível conectar')
    await waitFor(() => expect(screen.getByRole('button', { name: /entrar/i })).not.toBeDisabled())
  })
})
