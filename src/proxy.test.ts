import { describe, it, expect } from 'vitest'
import { NextRequest } from 'next/server'
import { proxy } from './proxy'

function makeToken(
  entityType: 'user' | 'operator',
  role: string,
  mustChangePassword = false,
) {
  const encode = (obj: object) =>
    btoa(JSON.stringify(obj)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  const header = encode({ alg: 'HS256', typ: 'JWT' })
  const payload = encode({
    sub: 1,
    email: 'someone@test.com',
    role,
    entityType,
    mustChangePassword,
    iat: 1000,
    exp: 9999999999,
  })
  return `${header}.${payload}.fakesig`
}

function makeRequest(path: string, token?: string) {
  return new NextRequest(`http://localhost:3000${path}`, {
    headers: token ? { cookie: `access_token=${token}` } : {},
  })
}

function redirectPath(res: Response) {
  const location = res.headers.get('location')
  return location ? new URL(location).pathname : null
}

describe('proxy', () => {
  describe('/minha-area', () => {
    it('redirects anonymous visitors to login', () => {
      const res = proxy(makeRequest('/minha-area'))
      expect(redirectPath(res)).toBe('/login')
    })

    it('lets authenticated users through', () => {
      const res = proxy(makeRequest('/minha-area', makeToken('user', 'STUDENT')))
      expect(res.headers.get('location')).toBeNull()
    })

    it('redirects logged-in operators to their own dashboard', () => {
      const res = proxy(makeRequest('/minha-area', makeToken('operator', 'OPERATOR')))
      expect(redirectPath(res)).toBe('/operator')
    })
  })

  describe('/operator', () => {
    it('redirects anonymous visitors to login', () => {
      const res = proxy(makeRequest('/operator'))
      expect(redirectPath(res)).toBe('/login')
    })

    it('lets operators through', () => {
      const res = proxy(makeRequest('/operator', makeToken('operator', 'OPERATOR')))
      expect(res.headers.get('location')).toBeNull()
    })

    it('redirects logged-in users to their own area', () => {
      const res = proxy(makeRequest('/operator/loans', makeToken('user', 'STUDENT')))
      expect(redirectPath(res)).toBe('/minha-area')
    })
  })

  describe('mustChangePassword enforcement', () => {
    it('redirects a flagged user from /minha-area to /alterar-senha', () => {
      const res = proxy(makeRequest('/minha-area', makeToken('user', 'STUDENT', true)))
      expect(redirectPath(res)).toBe('/alterar-senha')
    })

    it('redirects a flagged user from /catalogo to /alterar-senha', () => {
      const res = proxy(makeRequest('/catalogo', makeToken('user', 'STUDENT', true)))
      expect(redirectPath(res)).toBe('/alterar-senha')
    })

    it('lets the user through once the flag is cleared', () => {
      const res = proxy(makeRequest('/minha-area', makeToken('user', 'STUDENT', false)))
      expect(res.headers.get('location')).toBeNull()
    })
  })

  describe('/catalogo', () => {
    it('lets anonymous visitors through (public catalog)', () => {
      const res = proxy(makeRequest('/catalogo'))
      expect(res.headers.get('location')).toBeNull()
    })

    it('lets any authenticated entity through', () => {
      const res = proxy(makeRequest('/catalogo', makeToken('user', 'STUDENT')))
      expect(res.headers.get('location')).toBeNull()
    })
  })
})
