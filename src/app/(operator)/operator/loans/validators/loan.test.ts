import { describe, it, expect } from 'vitest'
import { loanSchema } from './loan'

describe('loanSchema', () => {
  const valid = {
    userId: 1,
    copyId: 2,
    expectedReturnDate: '2026-07-15',
  }

  it('accepts valid loan data', () => {
    expect(loanSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects missing userId', () => {
    const { userId: _, ...rest } = valid
    const result = loanSchema.safeParse(rest)
    expect(result.success).toBe(false)
  })

  it('rejects non-positive copyId', () => {
    const result = loanSchema.safeParse({ ...valid, copyId: 0 })
    expect(result.success).toBe(false)
  })

  it('rejects empty expectedReturnDate', () => {
    const result = loanSchema.safeParse({ ...valid, expectedReturnDate: '' })
    expect(result.success).toBe(false)
  })
})
