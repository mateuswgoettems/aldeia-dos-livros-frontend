import { describe, it, expect } from 'vitest'
import { createUserSchema, updateUserSchema } from './user'

const validInput = {
  cpf: '000.000.000-00',
  matricula: 'A001',
  fullName: 'Ada Lovelace',
  username: 'ada',
  email: 'ada@aldeia.dev',
  password: 'Secure@1',
  role: 'STUDENT' as const,
  phone: '5199999999',
}

describe('createUserSchema', () => {
  it('accepts a valid input', () => {
    expect(createUserSchema.safeParse(validInput).success).toBe(true)
  })

  it('accepts an empty or missing phone', () => {
    expect(createUserSchema.safeParse({ ...validInput, phone: '' }).success).toBe(true)
    expect(createUserSchema.safeParse({ ...validInput, phone: undefined }).success).toBe(true)
  })

  it('rejects a weak password', () => {
    expect(createUserSchema.safeParse({ ...validInput, password: 'abc123' }).success).toBe(false)
    expect(createUserSchema.safeParse({ ...validInput, password: 'short' }).success).toBe(false)
  })

  it('rejects a missing cpf or matricula', () => {
    expect(createUserSchema.safeParse({ ...validInput, cpf: '' }).success).toBe(false)
    expect(createUserSchema.safeParse({ ...validInput, matricula: '' }).success).toBe(false)
  })

  it('rejects an invalid role', () => {
    expect(createUserSchema.safeParse({ ...validInput, role: 'ADMIN' }).success).toBe(false)
  })

  it('enforces backend max lengths', () => {
    expect(createUserSchema.safeParse({ ...validInput, cpf: 'x'.repeat(15) }).success).toBe(false)
    expect(createUserSchema.safeParse({ ...validInput, matricula: 'x'.repeat(11) }).success).toBe(false)
    expect(createUserSchema.safeParse({ ...validInput, fullName: 'x'.repeat(61) }).success).toBe(false)
    expect(createUserSchema.safeParse({ ...validInput, username: 'x'.repeat(21) }).success).toBe(false)
    expect(createUserSchema.safeParse({ ...validInput, phone: 'x'.repeat(14) }).success).toBe(false)
  })
})

describe('updateUserSchema', () => {
  const { password: _pw, ...updateInput } = validInput

  it('accepts a valid input without password', () => {
    expect(updateUserSchema.safeParse(updateInput).success).toBe(true)
  })

  it('enforces the same field rules as creation', () => {
    expect(updateUserSchema.safeParse({ ...updateInput, email: 'nope' }).success).toBe(false)
    expect(updateUserSchema.safeParse({ ...updateInput, fullName: '' }).success).toBe(false)
    expect(updateUserSchema.safeParse({ ...updateInput, role: 'ADMIN' }).success).toBe(false)
  })
})
