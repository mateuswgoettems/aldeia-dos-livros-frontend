import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from './route'

const signupBody = {
  cpf: '000.000.000-00',
  fullName: 'Ada Lovelace',
  username: 'ada',
  email: 'ada@aldeia.dev',
  password: 'Secure@1',
  phone: '5199999999',
}

function makeRequest(body: object = signupBody) {
  return new NextRequest('http://localhost:3000/api/auth/signup', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('POST /api/auth/signup', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          data: {
            signUp: {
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

  it('sets both auth cookies and returns ok with entityType', async () => {
    const res = await POST(makeRequest())
    const body = (await res.json()) as { ok: boolean; entityType: string }

    expect(body.ok).toBe(true)
    expect(body.entityType).toBe('user')
    expect(res.cookies.get('access_token')?.value).toBe('new.access.token')
    expect(res.cookies.get('refresh_token')?.value).toBe('new.refresh.token')
    expect(res.cookies.get('refresh_token')?.httpOnly).toBe(true)
  })

  it('forwards the signup fields to the GraphQL mutation', async () => {
    await POST(makeRequest())

    const [, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
    const payload = JSON.parse(init.body as string) as { variables: { input: object } }
    expect(payload.variables.input).toEqual(signupBody)
  })

  it('turns GraphQL errors into HTTP errors with a pt-BR message', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: () =>
        Promise.resolve({
          errors: [
            {
              message: 'Email, CPF or username already in use',
              extensions: { code: 'CONFLICT' },
            },
          ],
        }),
    } as Response)

    const res = await POST(makeRequest())
    const body = (await res.json()) as { error: string }

    expect(res.status).toBe(409)
    expect(body.error).toBe('Email, CPF ou nome de usuário já cadastrado.')
  })
})
