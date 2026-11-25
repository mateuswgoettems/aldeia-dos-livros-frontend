import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from './route'

function makeRequest(withToken = true) {
  const req = new NextRequest('http://localhost:3000/api/auth/logout', {
    method: 'POST',
  })
  if (withToken) req.cookies.set('access_token', 'access.jwt.token')
  return req
}

describe('POST /api/auth/logout', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    global.fetch = vi
      .fn()
      .mockResolvedValue({ json: () => Promise.resolve({ data: { logout: true } }) } as Response)
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  it('revokes the session on the API with the access token', async () => {
    await POST(makeRequest())

    const [, init] = (global.fetch as ReturnType<typeof vi.fn>).mock
      .calls[0] as [string, RequestInit]
    const headers = init.headers as Record<string, string>
    expect(headers.Authorization).toBe('Bearer access.jwt.token')
    expect(init.body as string).toContain('logout')
  })

  it('clears the refresh cookie on the path it was written to', async () => {
    const res = await POST(makeRequest())
    const cookies = res.headers.getSetCookie()

    expect(cookies).toContainEqual(
      expect.stringContaining('refresh_token=;'),
    )
    expect(
      cookies.find((cookie) => cookie.startsWith('refresh_token=')),
    ).toContain('Path=/api/auth/refresh')
    expect(
      cookies.find((cookie) => cookie.startsWith('access_token=')),
    ).toContain('Path=/')
  })

  it('clears the cookies even when the API cannot be reached', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'))

    const res = await POST(makeRequest())

    expect(res.status).toBe(200)
    expect(res.headers.getSetCookie()).toHaveLength(2)
  })

  it('skips the API call when there is no session cookie', async () => {
    const res = await POST(makeRequest(false))

    expect(global.fetch).not.toHaveBeenCalled()
    expect(res.status).toBe(200)
  })

  it('bounds the API call with a timeout and still clears the cookies when it fires', async () => {
    global.fetch = vi.fn().mockRejectedValue(new DOMException('timed out', 'TimeoutError'))

    const res = await POST(makeRequest())

    const [, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
    expect(init.signal).toBeInstanceOf(AbortSignal)
    expect(res.status).toBe(200)
    expect(res.headers.getSetCookie()).toHaveLength(2)
  })
})
