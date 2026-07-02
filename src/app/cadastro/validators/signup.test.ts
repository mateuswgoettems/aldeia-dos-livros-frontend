import { describe, it, expect } from 'vitest'
import { signupSchema } from './signup'

const valid = {
  cpf: '000.000.000-00',
  fullName: 'Ada Lovelace',
  username: 'ada',
  email: 'ada@aldeia.dev',
  password: 'Secure@1',
  confirmPassword: 'Secure@1',
  phone: '5199999999',
}

describe('signupSchema', () => {
  it('accepts a valid input', () => {
    expect(signupSchema.safeParse(valid).success).toBe(true)
  })

  it('accepts an empty or missing phone', () => {
    expect(signupSchema.safeParse({ ...valid, phone: '' }).success).toBe(true)
    expect(signupSchema.safeParse({ ...valid, phone: undefined }).success).toBe(true)
  })

  it('rejects a weak password', () => {
    expect(
      signupSchema.safeParse({ ...valid, password: 'abc123', confirmPassword: 'abc123' }).success,
    ).toBe(false)
  })

  it('rejects a mismatched confirmation with the message on confirmPassword', () => {
    const result = signupSchema.safeParse({ ...valid, confirmPassword: 'Outra@123' })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(
        result.error.issues.some((i) => i.path.includes('confirmPassword')),
      ).toBe(true)
    }
  })

  it('rejects a missing cpf', () => {
    expect(signupSchema.safeParse({ ...valid, cpf: '' }).success).toBe(false)
  })

  it('enforces backend max lengths', () => {
    expect(signupSchema.safeParse({ ...valid, cpf: 'x'.repeat(15) }).success).toBe(false)
    expect(signupSchema.safeParse({ ...valid, fullName: 'x'.repeat(61) }).success).toBe(false)
    expect(signupSchema.safeParse({ ...valid, username: 'x'.repeat(21) }).success).toBe(false)
    expect(signupSchema.safeParse({ ...valid, phone: 'x'.repeat(14) }).success).toBe(false)
  })
})
