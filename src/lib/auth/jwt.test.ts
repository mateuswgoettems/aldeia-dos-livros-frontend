import { describe, it, expect } from 'vitest'
import { resolveLoginRedirect } from './jwt'

describe('resolveLoginRedirect', () => {
  it('sends users to /minha-area by default', () => {
    expect(resolveLoginRedirect('user', null)).toBe('/minha-area')
  })

  it('sends operators to /operator by default', () => {
    expect(resolveLoginRedirect('operator', null)).toBe('/operator')
  })

  it('honors a redirect target the entity can access', () => {
    expect(resolveLoginRedirect('user', '/catalogo/5')).toBe('/catalogo/5')
    expect(resolveLoginRedirect('operator', '/operator/loans')).toBe('/operator/loans')
  })

  it('ignores an operator-only redirect for users', () => {
    expect(resolveLoginRedirect('user', '/operator/loans')).toBe('/minha-area')
  })

  it('ignores a user-only redirect for operators', () => {
    expect(resolveLoginRedirect('operator', '/minha-area')).toBe('/operator')
  })

  it('falls back to home for an unknown entity type', () => {
    expect(resolveLoginRedirect('something-else', null)).toBe('/')
  })

  it('short-circuits to /alterar-senha when the password must be changed', () => {
    expect(resolveLoginRedirect('user', null, true)).toBe('/alterar-senha')
    expect(resolveLoginRedirect('user', '/catalogo/5', true)).toBe('/alterar-senha')
  })

  it('ignores mustChangePassword when false or absent', () => {
    expect(resolveLoginRedirect('user', null, false)).toBe('/minha-area')
    expect(resolveLoginRedirect('operator', null)).toBe('/operator')
  })

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    '//evil.com',
    '/\\evil.com',
    'https://evil.com/x',
    '/\t/evil.com',
  ])('falls back to home for unsafe redirect %j', (redirect) => {
    expect(resolveLoginRedirect('user', redirect)).toBe('/minha-area')
  })

  it('keeps query and hash of same-origin paths', () => {
    expect(resolveLoginRedirect('user', '/catalogo/5?x=1#a')).toBe('/catalogo/5?x=1#a')
  })
})
