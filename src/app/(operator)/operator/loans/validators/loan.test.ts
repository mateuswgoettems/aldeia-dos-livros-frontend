import { describe, it, expect } from 'vitest'
import { loanSchema } from './loan'

describe('loanSchema', () => {
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = tomorrow.toISOString().split('T')[0]

  const valid = {
    operatorId: 1,
    copyId: 5,
    userId: 3,
    expectedReturnDate: tomorrowStr,
  }

  it('accepts valid loan input', () => {
    expect(loanSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects past expectedReturnDate', () => {
    const result = loanSchema.safeParse({ ...valid, expectedReturnDate: '2020-01-01' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('expectedReturnDate')
    }
  })

  it('rejects non-positive copyId', () => {
    const result = loanSchema.safeParse({ ...valid, copyId: 0 })
    expect(result.success).toBe(false)
  })

  it('rejects non-positive userId', () => {
    const result = loanSchema.safeParse({ ...valid, userId: -1 })
    expect(result.success).toBe(false)
  })
})
