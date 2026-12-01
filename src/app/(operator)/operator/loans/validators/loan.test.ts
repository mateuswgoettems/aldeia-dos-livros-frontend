import { describe, it, expect, vi, afterEach } from 'vitest'
import { loanSchema } from './loan'

const localDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

describe('loanSchema', () => {
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = localDate(tomorrow)

  const valid = {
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

  describe('at 22:00 in America/Sao_Paulo', () => {
    const originalTz = process.env.TZ
    afterEach(() => {
      vi.useRealTimers()
      process.env.TZ = originalTz
    })

    it('accepts the next local day and rejects today', () => {
      process.env.TZ = 'America/Sao_Paulo'
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2026-11-26T01:00:00Z')) // 2026-11-25 22:00 BRT
      expect(loanSchema.safeParse({ ...valid, expectedReturnDate: '2026-11-26' }).success).toBe(true)
      expect(loanSchema.safeParse({ ...valid, expectedReturnDate: '2026-11-25' }).success).toBe(false)
    })
  })
})
