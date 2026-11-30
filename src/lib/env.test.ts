import { describe, it, expect } from 'vitest'
import { assertProductionEnv, assertPublicGraphqlUrl, graphqlServerUrl } from './env'

describe('assertProductionEnv', () => {
  it('throws in production without the secret', () => {
    expect(() => assertProductionEnv({ NODE_ENV: 'production' })).toThrow(/INTERNAL_PROXY_SECRET/)
  })

  it('throws in production when the secret is whitespace only', () => {
    expect(() =>
      assertProductionEnv({ NODE_ENV: 'production', INTERNAL_PROXY_SECRET: '  ' }),
    ).toThrow(/INTERNAL_PROXY_SECRET/)
  })

  it('passes in production with the secret', () => {
    expect(() =>
      assertProductionEnv({ NODE_ENV: 'production', INTERNAL_PROXY_SECRET: 'x' }),
    ).not.toThrow()
  })

  it('passes outside production without the secret', () => {
    expect(() => assertProductionEnv({ NODE_ENV: 'development' })).not.toThrow()
    expect(() => assertProductionEnv({ NODE_ENV: 'test' })).not.toThrow()
  })
})

describe('graphqlServerUrl', () => {
  const pub = 'http://api/graphql'

  it('falls back to the public URL when the internal one is empty', () => {
    expect(graphqlServerUrl({ GRAPHQL_INTERNAL_URL: '', NEXT_PUBLIC_GRAPHQL_URL: pub })).toBe(pub)
  })

  it('prefers the internal URL when set', () => {
    expect(
      graphqlServerUrl({ GRAPHQL_INTERNAL_URL: 'http://internal/graphql', NEXT_PUBLIC_GRAPHQL_URL: pub }),
    ).toBe('http://internal/graphql')
  })

  it('treats whitespace-only as empty', () => {
    expect(graphqlServerUrl({ GRAPHQL_INTERNAL_URL: '  ', NEXT_PUBLIC_GRAPHQL_URL: pub })).toBe(pub)
  })

  it('throws naming both variables when neither is set', () => {
    for (const env of [{}, { GRAPHQL_INTERNAL_URL: '', NEXT_PUBLIC_GRAPHQL_URL: ' ' }]) {
      expect(() => graphqlServerUrl(env)).toThrow(/GRAPHQL_INTERNAL_URL.*NEXT_PUBLIC_GRAPHQL_URL/)
    }
  })

  it('throws on a value that is not a URL', () => {
    expect(() => graphqlServerUrl({ GRAPHQL_INTERNAL_URL: 'api' })).toThrow(/GRAPHQL_INTERNAL_URL/)
  })
})

describe('assertPublicGraphqlUrl', () => {
  it('accepts a valid URL', () => {
    expect(assertPublicGraphqlUrl({ NEXT_PUBLIC_GRAPHQL_URL: 'http://api/graphql' })).toBe('http://api/graphql')
  })

  it('throws when missing, empty or invalid', () => {
    for (const v of [undefined, '', '  ', 'nope']) {
      expect(() => assertPublicGraphqlUrl({ NEXT_PUBLIC_GRAPHQL_URL: v })).toThrow(/NEXT_PUBLIC_GRAPHQL_URL/)
    }
  })
})
