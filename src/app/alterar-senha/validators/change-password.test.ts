import { describe, it, expect } from 'vitest'
import { changePasswordSchema } from './change-password'

const valid = {
  currentPassword: 'Temp@123',
  newPassword: 'MinhaNova@1',
  confirmPassword: 'MinhaNova@1',
}

describe('changePasswordSchema', () => {
  it('accepts a valid input', () => {
    expect(changePasswordSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects an empty current password', () => {
    expect(changePasswordSchema.safeParse({ ...valid, currentPassword: '' }).success).toBe(false)
  })

  it('rejects a weak new password', () => {
    expect(changePasswordSchema.safeParse({ ...valid, newPassword: 'abc123', confirmPassword: 'abc123' }).success).toBe(false)
    expect(changePasswordSchema.safeParse({ ...valid, newPassword: 'curta', confirmPassword: 'curta' }).success).toBe(false)
  })

  it('rejects a mismatched confirmation with the message on confirmPassword', () => {
    const result = changePasswordSchema.safeParse({ ...valid, confirmPassword: 'Outra@123' })

    expect(result.success).toBe(false)
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes('confirmPassword'))
      expect(issue).toBeDefined()
    }
  })
})
