import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { visitorHeaders } from './forward-visitor'

function request(headers: Record<string, string>) {
  return new Request('http://localhost:3000/api/auth/login', { headers })
}

describe('visitorHeaders', () => {
  const originalSecret = process.env.INTERNAL_PROXY_SECRET

  beforeEach(() => {
    process.env.INTERNAL_PROXY_SECRET = 'shared-with-the-api'
  })

  afterEach(() => {
    if (originalSecret === undefined) delete process.env.INTERNAL_PROXY_SECRET
    else process.env.INTERNAL_PROXY_SECRET = originalSecret
  })

  it('forwards the visitor address with the secret that vouches for it', () => {
    const headers = visitorHeaders(request({ 'x-forwarded-for': '203.0.113.9' }))

    expect(headers).toEqual({
      'x-internal-secret': 'shared-with-the-api',
      'x-client-ip': '203.0.113.9',
    })
  })

  it('takes the entry the nearest proxy wrote, not the one the caller sent', () => {
    // A caller can put anything on the left of X-Forwarded-For. Trusting it
    // would let them claim a fresh address per request — with this server's
    // secret vouching for the lie — and never reach any limit.
    const headers = visitorHeaders(
      request({ 'x-forwarded-for': '1.2.3.4, 203.0.113.9' }),
    )

    expect(headers['x-client-ip']).toBe('203.0.113.9')
  })

  it('uses the only entry when the platform replaced the header', () => {
    const headers = visitorHeaders(request({ 'x-forwarded-for': '203.0.113.9' }))

    expect(headers['x-client-ip']).toBe('203.0.113.9')
  })

  it('falls back to x-real-ip', () => {
    const headers = visitorHeaders(request({ 'x-real-ip': '198.51.100.4' }))

    expect(headers['x-client-ip']).toBe('198.51.100.4')
  })

  it('sends nothing at all when no secret is configured', () => {
    delete process.env.INTERNAL_PROXY_SECRET

    expect(visitorHeaders(request({ 'x-forwarded-for': '203.0.113.9' }))).toEqual(
      {},
    )
  })

  it('sends the secret without an address when the address is unknown', () => {
    // The API reads this as "cannot attribute" and skips limiting, rather
    // than counting this server as the visitor.
    expect(visitorHeaders(request({}))).toEqual({
      'x-internal-secret': 'shared-with-the-api',
    })
  })
})
