import { describe, it, expect } from 'vitest'
import { loanStatus, splitLoans, type MyLoan } from './loans'

function makeLoan(overrides: Partial<MyLoan> = {}): MyLoan {
  return {
    id: 1,
    loanDateTime: '2026-06-01T10:00:00.000Z',
    expectedReturnDate: '2026-06-15T00:00:00.000Z',
    returnDate: null,
    isOverdue: false,
    copy: {
      id: 3,
      publication: { id: 4, title: 'Dom Casmurro' },
    },
    ...overrides,
  }
}

describe('loanStatus', () => {
  it('is returned when the loan has a return date', () => {
    expect(loanStatus(makeLoan({ returnDate: '2026-06-10T00:00:00.000Z' }))).toBe('returned')
  })

  it('is returned even when the return happened after the due date', () => {
    expect(
      loanStatus(makeLoan({ returnDate: '2026-06-20T00:00:00.000Z', isOverdue: false })),
    ).toBe('returned')
  })

  it('is overdue when past due and not returned', () => {
    expect(loanStatus(makeLoan({ isOverdue: true }))).toBe('overdue')
  })

  it('is active otherwise', () => {
    expect(loanStatus(makeLoan())).toBe('active')
  })
})

describe('splitLoans', () => {
  it('splits loans into current and history by return date', () => {
    const active = makeLoan({ id: 1 })
    const overdue = makeLoan({ id: 2, isOverdue: true })
    const returned = makeLoan({ id: 3, returnDate: '2026-06-10T00:00:00.000Z' })

    const { current, history } = splitLoans([active, overdue, returned])

    expect(current.map((l) => l.id)).toEqual([1, 2])
    expect(history.map((l) => l.id)).toEqual([3])
  })

  it('handles an empty list', () => {
    expect(splitLoans([])).toEqual({ current: [], history: [] })
  })
})
