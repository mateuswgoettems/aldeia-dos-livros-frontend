import { describe, it, expect, afterEach } from 'vitest'
import { resolveSiteUrl, site } from './site'

const ENV_KEYS = ['NEXT_PUBLIC_SITE_URL', 'VERCEL_PROJECT_PRODUCTION_URL', 'VERCEL_URL']
const original = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]))

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (original[key] === undefined) delete process.env[key]
    else process.env[key] = original[key]
  }
})

describe('resolveSiteUrl', () => {
  it('uses the configured address', () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: 'https://aldeia.dev' })).toBe(
      'https://aldeia.dev',
    )
  })

  it('drops a trailing slash so joined paths do not double up', () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: 'https://aldeia.dev/' })).toBe(
      'https://aldeia.dev',
    )
  })

  it('assumes https for a bare host, which is how Vercel reports one', () => {
    expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'aldeia.vercel.app' })).toBe(
      'https://aldeia.vercel.app',
    )
  })

  it('prefers the production address over the per-deployment one', () => {
    // Otherwise every preview deployment would publish canonical URLs
    // pointing at itself, and search engines would index the previews.
    expect(
      resolveSiteUrl({
        VERCEL_PROJECT_PRODUCTION_URL: 'aldeia.dev',
        VERCEL_URL: 'aldeia-git-branch-abc123.vercel.app',
      }),
    ).toBe('https://aldeia.dev')
  })

  it('falls back to localhost so metadata still resolves while developing', () => {
    expect(resolveSiteUrl({})).toBe('http://localhost:3000')
  })

  it('exposes a usable site config', () => {
    expect(site.name).toBeTruthy()
    expect(site.description).toBeTruthy()
    expect(() => new URL(site.url)).not.toThrow()
  })

  it('carries everything the screens would otherwise hardcode', () => {
    // The point of this file: changing client means changing it, and
    // nothing else. A missing field here means a screen kept its own copy.
    expect(site.shortName).toBeTruthy()
    expect(site.tagline).toBeTruthy()
  })

  it('says it is a demo and who made it', () => {
    expect(site.demo.notice).toMatch(/demonstração/i)
    expect(site.demo.about).toMatch(/fictícia/i)
    expect(site.demo.author).toBeTruthy()
    expect(() => new URL(site.demo.authorUrl)).not.toThrow()
  })
})
