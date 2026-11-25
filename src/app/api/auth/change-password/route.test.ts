import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from './route'

function makeRequest(withToken = true) {
  return new NextRequest('http://localhost:3000/api/auth/change-password', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(withToken ? { cookie: 'access_token=current.jwt.token' } : {}),
    },
    body: JSON.stringify({ currentPassword: 'Temp@123', newPassword: 'MinhaNova@1' }),
  })
}

describe('POST /api/auth/change-password', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          data: {
            changePassword: {
              accessToken: 'new.access.token',
              refreshToken: 'new.refresh.token',
              entityType: 'user',
              role: 'STUDENT',
              mustChangePassword: false,
            },
          },
        }),
    } as Response)
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  it('rewrites both auth cookies with the fresh tokens', async () => {
    const res = await POST(makeRequest())
    const body = (await res.json()) as { ok: boolean }

    expect(body.ok).toBe(true)
    expect(res.cookies.get('access_token')?.value).toBe('new.access.token')
    expect(res.cookies.get('refresh_token')?.value).toBe('new.refresh.token')
    expect(res.cookies.get('refresh_token')?.httpOnly).toBe(true)
  })

  it('sends the current access token as bearer to the GraphQL API', async () => {
    await POST(makeRequest())

    const [, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer current.jwt.token')
  })

  it('returns 401 when there is no access token cookie', async () => {
    const res = await POST(makeRequest(false))

    expect(res.status).toBe(401)
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('propagates GraphQL errors', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          errors: [
            { message: 'Invalid current password', extensions: { code: 'UNAUTHENTICATED' } },
          ],
        }),
    } as Response)

    const res = await POST(makeRequest())

    expect(res.status).toBe(401)
  })

  describe('when the API is unavailable', () => {
    it('answers 502 JSON when the connection is refused', async () => {
      global.fetch = vi.fn().mockRejectedValue(new TypeError('fetch failed'))

      const res = await POST(makeRequest())

      expect(res.status).toBe(502)
      expect(((await res.json()) as { error: string }).error).toMatch(/indisponível/)
    })

    it('answers 502 JSON when the API replies with HTML', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        status: 502,
        json: () => Promise.reject(new SyntaxError('Unexpected token <')),
      } as Response)

      const res = await POST(makeRequest())

      expect(res.status).toBe(502)
      expect(((await res.json()) as { error: string }).error).toMatch(/indisponível/)
    })

    it('passes a timeout signal to the upstream call', async () => {
      await POST(makeRequest())

      const [, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
      expect(init.signal).toBeInstanceOf(AbortSignal)
    })
  })

  it('answers 400 JSON for a malformed request body', async () => {
    const res = await POST(
      new NextRequest('http://localhost:3000/api/auth/change-password', {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: 'access_token=current.jwt.token' },
        body: '{not json',
      }),
    )

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Requisição inválida.' })
    expect(global.fetch).not.toHaveBeenCalled()
  })
})
