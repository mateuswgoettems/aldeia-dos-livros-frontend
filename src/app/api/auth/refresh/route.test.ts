import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, POST } from './route'

function makeRequest(method: 'GET' | 'POST', query = '', refreshToken?: string) {
  return new NextRequest(`http://localhost:3000/api/auth/refresh${query}`, {
    method,
    headers: refreshToken ? { cookie: `refresh_token=${refreshToken}` } : {},
  })
}

function mockGraphql(body: object) {
  global.fetch = vi.fn().mockResolvedValue({ json: () => Promise.resolve(body) } as Response)
}

const success = {
  data: { refreshToken: { accessToken: 'new.access', refreshToken: 'new.refresh' } },
}
const rejected = {
  errors: [{ message: 'Invalid refresh token', extensions: { code: 'UNAUTHENTICATED' } }],
}

function location(res: Response) {
  const url = new URL(res.headers.get('location')!)
  return { origin: url.origin, path: url.pathname + url.search }
}

describe('/api/auth/refresh', () => {
  const originalFetch = global.fetch

  beforeEach(() => mockGraphql(success))

  afterEach(() => {
    global.fetch = originalFetch
  })

  describe('GET', () => {
    it('sets both cookies and redirects to the target on success', async () => {
      const res = await GET(makeRequest('GET', '?redirect=%2Fminha-area%3Ftab%3Dloans', 'old.refresh'))

      expect(res.status).toBe(307)
      expect(location(res)).toEqual({
        origin: 'http://localhost:3000',
        path: '/minha-area?tab=loans',
      })
      expect(res.cookies.get('access_token')?.value).toBe('new.access')
      const refresh = res.cookies.get('refresh_token')
      expect(refresh?.value).toBe('new.refresh')
      expect(refresh?.path).toBe('/api/auth')
      expect(refresh?.httpOnly).toBe(true)
    })

    it('redirects to login without a refresh cookie', async () => {
      const res = await GET(makeRequest('GET', '?redirect=%2Foperator'))

      expect(location(res).path).toBe('/login?redirect=%2Foperator')
      expect(global.fetch).not.toHaveBeenCalled()
    })

    it('redirects to login and drops the refresh cookie when the backend rejects it', async () => {
      mockGraphql(rejected)
      const res = await GET(makeRequest('GET', '?redirect=%2Foperator', 'stale.refresh'))

      expect(location(res).path).toBe('/login?redirect=%2Foperator')
      expect(res.cookies.get('access_token')).toBeUndefined()
      const refresh = res.cookies.get('refresh_token')
      expect(refresh?.value).toBe('')
      expect(refresh?.path).toBe('/api/auth')
    })

    it('redirects to login when the backend is unreachable', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'))
      const res = await GET(makeRequest('GET', '?redirect=%2Fminha-area', 'old.refresh'))

      expect(location(res).path).toBe('/login?redirect=%2Fminha-area')
    })

    it.each(['//evil.com', 'https://evil.com', '/\\evil.com', '/\t/evil.com', 'minha-area'])(
      'keeps the redirect same-origin for %s',
      async (target) => {
        const res = await GET(
          makeRequest('GET', `?redirect=${encodeURIComponent(target)}`, 'old.refresh'),
        )

        expect(location(res)).toEqual({ origin: 'http://localhost:3000', path: '/' })
      },
    )
  })

  describe('POST', () => {
    it('returns the new access token and sets both cookies', async () => {
      const res = await POST(makeRequest('POST', '', 'old.refresh'))

      expect(res.status).toBe(200)
      expect(await res.json()).toEqual({ accessToken: 'new.access' })
      expect(res.cookies.get('access_token')?.value).toBe('new.access')
      expect(res.cookies.get('refresh_token')?.value).toBe('new.refresh')
    })

    it('returns 401 without a refresh cookie', async () => {
      const res = await POST(makeRequest('POST'))
      expect(res.status).toBe(401)
    })

    it('returns 401 when the backend rejects the token', async () => {
      mockGraphql(rejected)
      const res = await POST(makeRequest('POST', '', 'stale.refresh'))
      expect(res.status).toBe(401)
    })
  })

  describe('when the API is unavailable', () => {
    it('POST answers 502 JSON instead of throwing', async () => {
      global.fetch = vi.fn().mockRejectedValue(new TypeError('fetch failed'))

      const res = await POST(makeRequest('POST', '', 'old.refresh'))

      expect(res.status).toBe(502)
      expect(((await res.json()) as { error: string }).error).toMatch(/indisponível/)
    })

    it('GET redirects to login and keeps the refresh cookie', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        json: () => Promise.reject(new SyntaxError('Unexpected token <')),
      } as Response)

      const res = await GET(makeRequest('GET', '?redirect=%2Foperator', 'old.refresh'))

      expect(location(res).path).toBe('/login?redirect=%2Foperator')
      expect(res.headers.getSetCookie()).toEqual([])
    })
  })

  describe('behind a reverse proxy', () => {
    // `next start` builds req.url from its bind address, not the Host.
    const proxied = (query: string, refreshToken?: string) =>
      new NextRequest(`https://localhost:3000/api/auth/refresh${query}`, {
        headers: refreshToken ? { cookie: `refresh_token=${refreshToken}` } : {},
      })

    beforeEach(() => vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://biblioteca.example'))
    afterEach(() => vi.unstubAllEnvs())

    it('sends the visitor to login on the public site, not the bind address', async () => {
      const res = await GET(proxied('?redirect=/minha-area'))
      expect(location(res)).toEqual({
        origin: 'https://biblioteca.example',
        path: '/login?redirect=%2Fminha-area',
      })
    })

    it('bounces back to the target on the public site after renewing', async () => {
      const res = await GET(proxied('?redirect=/minha-area', 'old.refresh'))
      expect(location(res)).toEqual({ origin: 'https://biblioteca.example', path: '/minha-area' })
    })
  })
})
