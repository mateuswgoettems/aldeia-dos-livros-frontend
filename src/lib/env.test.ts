import { describe, it, expect } from 'vitest'
import { assertProductionEnv } from './env'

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
