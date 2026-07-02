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
})
