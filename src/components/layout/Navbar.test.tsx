import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import Navbar from './Navbar'

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

function makeToken(entityType: 'user' | 'operator', role: string) {
  const encode = (obj: object) =>
    btoa(JSON.stringify(obj)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({
    sub: 1,
    email: 'someone@test.com',
    role,
    entityType,
    iat: 1000,
    exp: 9999999999,
  })}.fakesig`
}

function clearAccessTokenCookie() {
  document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'
}

describe('Navbar', () => {
  afterEach(() => {
    cleanup()
    clearAccessTokenCookie()
  })

  it('shows Entrar when logged out', () => {
    render(<Navbar />)

    expect(screen.getByRole('link', { name: /entrar/i })).toBeInTheDocument()
    expect(screen.queryByText(/sair/i)).not.toBeInTheDocument()
  })

  it('shows Dashboard and Sair for a logged-in operator', () => {
    document.cookie = `access_token=${makeToken('operator', 'OPERATOR')}; path=/`

    render(<Navbar />)

    expect(screen.getByRole('link', { name: /dashboard/i })).toHaveAttribute(
      'href',
      '/operator',
    )
    expect(screen.getByRole('button', { name: /sair/i })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /entrar/i })).not.toBeInTheDocument()
  })

  it('shows Sair but no operator Dashboard for a logged-in user', () => {
    document.cookie = `access_token=${makeToken('user', 'STUDENT')}; path=/`

    render(<Navbar />)

    expect(screen.queryByRole('link', { name: /dashboard/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sair/i })).toBeInTheDocument()
  })
})

describe('Navbar SSR hydration', () => {
  it('server output ignores the cookie and hydrates without errors', async () => {
    const { renderToString } = await import('react-dom/server')
    const { hydrateRoot } = await import('react-dom/client')
    const { act } = await import('react')
    document.cookie = `access_token=${makeToken('user', 'STUDENT')}; path=/`
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const html = renderToString(<Navbar />)
    expect(html).toContain('Entrar')
    const el = document.createElement('div')
    el.innerHTML = html
    document.body.appendChild(el)
    await act(async () => {
      hydrateRoot(el, <Navbar />)
    })
    expect(errors).not.toHaveBeenCalled()
    expect(el.textContent).toContain('Sair')
    errors.mockRestore()
    el.remove()
    clearAccessTokenCookie()
  })
})
