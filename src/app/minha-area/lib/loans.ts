export interface MyLoanPublication {
  id: number
  title: string
}

export interface MyLoanCopy {
  id: number
  publication: MyLoanPublication | null
}

export interface MyLoan {
  id: number
  loanDateTime: unknown
  expectedReturnDate: unknown
  returnDate?: unknown | null
  isOverdue: boolean
  copy: MyLoanCopy | null
}

export type LoanDisplayStatus = 'active' | 'overdue' | 'returned'

export function loanStatus(loan: MyLoan): LoanDisplayStatus {
  if (loan.returnDate != null) return 'returned'
  return loan.isOverdue ? 'overdue' : 'active'
}

export function splitLoans(loans: MyLoan[]): {
  current: MyLoan[]
  history: MyLoan[]
} {
  const current: MyLoan[] = []
  const history: MyLoan[] = []
  for (const loan of loans) {
    ;(loan.returnDate != null ? history : current).push(loan)
  }
  return { current, history }
}
