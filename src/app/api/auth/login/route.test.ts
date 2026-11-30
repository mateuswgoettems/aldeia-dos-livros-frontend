import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from './route'

function makeLoginRequest() {
  return new NextRequest('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'ada@test.com', password: 'Test@123' }),
  })
}

describe('POST /api/auth/login', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          data: {
            login: {
              accessToken: 'access.jwt.token',
              refreshToken: 'refresh.jwt.token',
              entityType: 'user',
              role: 'STUDENT',
              mustChangePassword: true,
            },
          },
        }),
    } as Response)
  })

  afterEach(() => {
    global.fetch = originalFetch
    vi.unstubAllEnvs()
  })

  it('returns entityType and role so the client can pick the landing page', async () => {
    const res = await POST(makeLoginRequest())
    const body = (await res.json()) as {
      ok: boolean
      entityType: string
      role: string
      mustChangePassword: boolean
    }

    expect(body.ok).toBe(true)
    expect(body.entityType).toBe('user')
    expect(body.role).toBe('STUDENT')
    expect(body.mustChangePassword).toBe(true)
  })

  it('sets both auth cookies', async () => {
    const res = await POST(makeLoginRequest())

    expect(res.cookies.get('access_token')?.value).toBe('access.jwt.token')
    expect(res.cookies.get('refresh_token')?.value).toBe('refresh.jwt.token')
  })

  it('propagates GraphQL errors as HTTP errors', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          errors: [
            { message: 'Invalid credentials', extensions: { code: 'UNAUTHENTICATED' } },
          ],
        }),
    } as Response)

    const res = await POST(makeLoginRequest())

    expect(res.status).toBe(401)
  })

  describe('when the API is unavailable', () => {
    it('answers 502 JSON when the connection is refused', async () => {
      global.fetch = vi.fn().mockRejectedValue(new TypeError('fetch failed'))

      const res = await POST(makeLoginRequest())

      expect(res.status).toBe(502)
      expect(((await res.json()) as { error: string }).error).toMatch(/indisponível/)
    })

    it('answers 502 JSON when the API replies with HTML', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        status: 502,
        json: () => Promise.reject(new SyntaxError('Unexpected token <')),
      } as Response)

      const res = await POST(makeLoginRequest())

      expect(res.status).toBe(502)
      expect(((await res.json()) as { error: string }).error).toMatch(/indisponível/)
    })

    it('passes a timeout signal to the upstream call', async () => {
      await POST(makeLoginRequest())

      const [, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
      expect(init.signal).toBeInstanceOf(AbortSignal)
    })
  })

  it('falls back to the public URL when GRAPHQL_INTERNAL_URL is empty', async () => {
    vi.stubEnv('GRAPHQL_INTERNAL_URL', '')
    vi.stubEnv('NEXT_PUBLIC_GRAPHQL_URL', 'http://api/graphql')

    await POST(makeLoginRequest())

    expect((global.fetch as ReturnType<typeof vi.fn>).mock.calls[0][0]).toBe('http://api/graphql')
  })

  it('answers 400 JSON for a malformed request body', async () => {
    const res = await POST(
      new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{not json',
      }),
    )

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Requisição inválida.' })
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it.each([
    ['text/plain content-type', { 'content-type': 'text/plain' }],
    [
      'foreign origin',
      { 'content-type': 'application/json', origin: 'https://evil.example' },
    ],
  ])('rejects cross-site requests (%s) with 403 and no upstream call', async (_n, headers) => {
    const res = await POST(
      new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers,
        body: JSON.stringify({ email: 'a@b.com', password: 'x' }),
      }),
    )
    expect(res.status).toBe(403)
    expect(global.fetch).not.toHaveBeenCalled()
  })
})
