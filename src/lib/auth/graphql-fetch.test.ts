import { describe, it, expect, vi, afterEach } from 'vitest'
import { NextRequest, NextResponse } from 'next/server'
import { graphqlFetch } from './graphql-fetch'

const req = new NextRequest('http://localhost:3000/api/auth/login', { method: 'POST' })
const query = { query: 'query { ok }' }

describe('graphqlFetch', () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
  })

  it('returns the parsed body and sends the bearer token', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: () => Promise.resolve({ data: { ok: true } }),
    } as Response)

    expect(await graphqlFetch(req, query, 'tok')).toEqual({ data: { ok: true } })
    const [, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok')
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it('answers 504 when the API times out', async () => {
    global.fetch = vi.fn().mockRejectedValue(new DOMException('timed out', 'TimeoutError'))

    const res = await graphqlFetch(req, query)

    expect(res).toBeInstanceOf(NextResponse)
    expect((res as NextResponse).status).toBe(504)
    expect(await (res as NextResponse).json()).toEqual({
      error: 'Serviço indisponível no momento. Tente novamente em instantes.',
    })
  })

  it('answers 502 when the API is unreachable', async () => {
    global.fetch = vi.fn().mockRejectedValue(new TypeError('fetch failed'))

    expect(((await graphqlFetch(req, query)) as NextResponse).status).toBe(502)
  })
})
