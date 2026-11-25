import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'

const loans = [
  { id: 1, copyId: 1, loanDateTime: '2026-01-01', expectedReturnDate: '2026-01-15', isOverdue: false, returnDate: '2026-01-10', user: { id: 1, fullName: 'Ana' }, copy: { id: 1, code: 'A-1', publicationId: 1, status: 'LOANED' } },
  { id: 2, copyId: 2, loanDateTime: '2026-01-01', expectedReturnDate: '2026-01-15', isOverdue: true, returnDate: null, user: { id: 2, fullName: 'Bia' }, copy: { id: 2, code: 'B-1', publicationId: 1, status: 'AVAILABLE' } },
]

vi.mock('@/lib/apollo/client', () => ({
  getApolloClient: async () => ({
    query: async () => ({ data: { loans: { items: loans, total: 2, page: 1, totalPages: 1 } } }),
  }),
}))

import LoansPage from './page'

describe('LoansPage returned status', () => {
  it('derives returned from returnDate, not copy status', async () => {
    render(await LoansPage({ searchParams: Promise.resolve({}) }))
    const [, a, b] = screen.getAllByRole('row')
    expect(within(a).getByText('Devolvido')).toBeInTheDocument()
    expect(within(a).getByRole('link', { name: 'Detalhes' })).toBeInTheDocument()
    expect(within(b).getByText('Em atraso')).toBeInTheDocument()
    expect(within(b).getByRole('link', { name: 'Devolver' })).toBeInTheDocument()
  })
})
