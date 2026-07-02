import { describe, it, expect } from 'vitest'
import { generatePassword } from './generate-password'
import { createUserSchema } from '@/app/(operator)/operator/users/validators/user'

const PASSWORD_REGEX = /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/

describe('generatePassword', () => {
  it('generates 12 characters by default', () => {
    expect(generatePassword()).toHaveLength(12)
  })

  it('respects a custom length', () => {
    expect(generatePassword(16)).toHaveLength(16)
  })

  it('always contains uppercase, lowercase, digit and special character', () => {
    for (let i = 0; i < 100; i++) {
      const pwd = generatePassword()
      expect(pwd).toMatch(/[A-Z]/)
      expect(pwd).toMatch(/[a-z]/)
      expect(pwd).toMatch(/\d/)
      expect(pwd).toMatch(/[!@#$%&*]/)
      expect(pwd).toMatch(PASSWORD_REGEX)
    }
  })

  it('always satisfies the create-user schema password rules', () => {
    const passwordField = createUserSchema.shape.password
    for (let i = 0; i < 100; i++) {
      expect(passwordField.safeParse(generatePassword()).success).toBe(true)
    }
  })

  it('does not repeat between calls', () => {
    expect(generatePassword()).not.toBe(generatePassword())
  })
})
