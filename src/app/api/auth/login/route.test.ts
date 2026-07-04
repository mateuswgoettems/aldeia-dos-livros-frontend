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
})
