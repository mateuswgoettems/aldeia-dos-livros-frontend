import { describe, it, expect } from 'vitest'
import { describeAuthError } from './error-messages'

const withCode = (code: string) => [
  { message: 'English backend message', extensions: { code } },
]

describe('describeAuthError', () => {
  it('tells the user the email or password is wrong on a failed login', () => {
    expect(describeAuthError('login', withCode('UNAUTHENTICATED'))).toEqual({
      status: 401,
      message: 'Email ou senha incorretos.',
    })
  })

  it('asks the user to wait when attempts are rate limited', () => {
    expect(describeAuthError('login', withCode('TOO_MANY_REQUESTS'))).toEqual({
      status: 429,
      message: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
    })
  })

  it('uses the same rate limit message for every operation', () => {
    expect(
      describeAuthError('signup', withCode('TOO_MANY_REQUESTS')).message,
    ).toBe('Muitas tentativas. Aguarde alguns minutos e tente novamente.')
  })

  it('reports an already registered account on signup', () => {
    expect(describeAuthError('signup', withCode('CONFLICT'))).toEqual({
      status: 409,
      message: 'Email, CPF ou nome de usuário já cadastrado.',
    })
  })

  it('tells the user the current password is wrong on password change', () => {
    expect(describeAuthError('changePassword', withCode('FORBIDDEN'))).toEqual({
      status: 403,
      message: 'Senha atual incorreta.',
    })
  })

  it('separates an expired session from a wrong current password', () => {
    expect(
      describeAuthError('changePassword', withCode('UNAUTHENTICATED')),
    ).toEqual({
      status: 401,
      message: 'Sua sessão expirou. Entre novamente.',
    })
  })

  it('never shows the backend message for codes it does not know', () => {
    expect(describeAuthError('login', withCode('INTERNAL_SERVER_ERROR'))).toEqual(
      { status: 400, message: 'Não foi possível entrar. Tente novamente.' },
    )
  })

  it('does not reuse a message meant for another operation', () => {
    expect(describeAuthError('signup', withCode('UNAUTHENTICATED'))).toEqual({
      status: 401,
      message: 'Não foi possível criar a conta. Tente novamente.',
    })
  })

  it('falls back when the response carries no errors at all', () => {
    expect(describeAuthError('changePassword', undefined)).toEqual({
      status: 400,
      message: 'Não foi possível alterar a senha. Tente novamente.',
    })
  })
})
