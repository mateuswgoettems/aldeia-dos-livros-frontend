import { afterEach, describe, expect, it, vi } from 'vitest'

async function load(env: Record<string, string | undefined>) {
  vi.resetModules()
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v as string)
  const config = (await import('./next.config')).default('phase-development-server')
  const [entry] = await config.headers!()
  const h = Object.fromEntries(entry.headers.map((x) => [x.key, x.value]))
  return { config, entry, h }
}

afterEach(() => vi.unstubAllEnvs())

describe('next.config security headers', () => {
  it('applies to all paths and hides X-Powered-By', async () => {
    const { config, entry } = await load({ NODE_ENV: 'production' })
    expect(config.poweredByHeader).toBe(false)
    expect(entry.source).toBe('/:path*')
  })

  it('production: strict CSP, HSTS, no eval/ws', async () => {
    const { h } = await load({
      NODE_ENV: 'production',
      NEXT_PUBLIC_GRAPHQL_URL: 'https://api.example.com/graphql',
    })
    const csp = h['Content-Security-Policy']
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain("object-src 'none'")
    expect(csp).toContain("base-uri 'self'")
    expect(csp).toContain("form-action 'self'")
    expect(csp).toContain("connect-src 'self' https://api.example.com")
    expect(csp).not.toContain('unsafe-eval')
    expect(csp).not.toContain('ws:')
    expect(h['X-Frame-Options']).toBe('DENY')
    expect(h['X-Content-Type-Options']).toBe('nosniff')
    expect(h['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
    expect(h['Permissions-Policy']).toBe('camera=(), microphone=(), geolocation=()')
    expect(h['Strict-Transport-Security']).toBe('max-age=63072000; includeSubDomains')
  })

  it('development: unsafe-eval and ws:, no HSTS', async () => {
    const { h } = await load({ NODE_ENV: 'development', NEXT_PUBLIC_GRAPHQL_URL: 'http://localhost:3000/graphql' })
    expect(h['Content-Security-Policy']).toContain("'unsafe-eval'")
    expect(h['Content-Security-Policy']).toContain('ws:')
    expect(h['Content-Security-Policy']).toContain('http://localhost:3000')
    expect(h['Strict-Transport-Security']).toBeUndefined()
  })

  it('skips the GraphQL origin when the URL is unset or invalid', async () => {
    for (const url of [undefined, 'not a url']) {
      const { h } = await load({ NODE_ENV: 'production', NEXT_PUBLIC_GRAPHQL_URL: url })
      expect(h['Content-Security-Policy']).toContain("connect-src 'self';")
    }
  })
})

describe('next.config build check', () => {
  it('fails the build without a valid NEXT_PUBLIC_GRAPHQL_URL', async () => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_GRAPHQL_URL', '')
    const config = (await import('./next.config')).default
    expect(() => config('phase-production-build')).toThrow(/NEXT_PUBLIC_GRAPHQL_URL/)
    expect(() => config('phase-production-server')).not.toThrow()
  })
})
