import { describe, it, expect } from 'vitest'
import { NextRequest } from 'next/server'
import { publicOrigin } from './public-origin'

// What `next start` hands a route behind a proxy: its bind address, not the Host.
const behindProxy = new NextRequest('https://localhost:3000/api/auth/login', {
  headers: { host: 'biblioteca.example' },
})

describe('publicOrigin', () => {
  it('uses the configured site URL instead of the bind address', () => {
    expect(
      publicOrigin(behindProxy, { NEXT_PUBLIC_SITE_URL: 'https://biblioteca.example' }),
    ).toBe('https://biblioteca.example')
  })

  it('reduces the site URL to its origin', () => {
    expect(
      publicOrigin(behindProxy, { NEXT_PUBLIC_SITE_URL: 'https://biblioteca.example/app/' }),
    ).toBe('https://biblioteca.example')
  })

  it('adds https to a bare host', () => {
    expect(publicOrigin(behindProxy, { NEXT_PUBLIC_SITE_URL: 'biblioteca.example' })).toBe(
      'https://biblioteca.example',
    )
  })

  it("falls back to the request's own origin when unset or blank", () => {
    const local = new NextRequest('http://localhost:3001/api/auth/login')
    expect(publicOrigin(local, {})).toBe('http://localhost:3001')
    expect(publicOrigin(local, { NEXT_PUBLIC_SITE_URL: '  ' })).toBe('http://localhost:3001')
  })
})
