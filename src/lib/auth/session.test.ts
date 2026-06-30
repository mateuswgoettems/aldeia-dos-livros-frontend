import { describe, it, expect } from 'vitest'
import { decodeJwtPayload } from './session'

describe('decodeJwtPayload', () => {
  it('returns null for an empty string', () => {
    expect(decodeJwtPayload('')).toBeNull()
  })

  it('returns null for a malformed token', () => {
    expect(decodeJwtPayload('not.a.jwt')).toBeNull()
  })

  it('decodes a valid JWT payload without verifying signature', () => {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
      .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
    const payload = btoa(JSON.stringify({
      sub: 1,
      email: 'op@test.com',
      role: 'OPERATOR',
      entityType: 'operator',
      iat: 1000,
    })).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
    const token = `${header}.${payload}.fakesig`

    const result = decodeJwtPayload(token)
    expect(result).toMatchObject({
      sub: 1,
      email: 'op@test.com',
      role: 'OPERATOR',
      entityType: 'operator',
    })
  })

  it('returns null when JSON parse fails', () => {
    const badPayload = btoa('not-json').replace(/=/g, '')
    expect(decodeJwtPayload(`h.${badPayload}.s`)).toBeNull()
  })
})
