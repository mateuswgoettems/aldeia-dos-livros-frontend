'use client'

import { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import Link from 'next/link'
import { graphql } from '@/gql/__generated__'
import { Button } from '@/components/ui/Button'

const LoansQuery = graphql(`
  query LoansPage($pagination: PaginationInput, $filter: LoanFilterInput) {
    loans(pagination: $pagination, filter: $filter) {
      items {
        id
        copyId
        userId
        operatorId
        loanDateTime
        expectedReturnDate
        isOverdue
        createdAt
        updatedAt
        user {
          id
          fullName
          email
        }
        copy {
          id
          publicationId
          status
        }
      }
      total
      page
      totalPages
    }
  }
`)

const CreateReturnMutation = graphql(`
  mutation ReturnLoan($input: CreateReturnInput!) {
    createReturn(input: $input) {
      id
      loanId
      returnDate
    }
  }
`)

export default function LoansPage() {
  const [page, setPage] = useState(1)
  const limit = 20

  const { data, loading } = useQuery(LoansQuery, {
    variables: { pagination: { page, limit } },
  })

  const [createReturn] = useMutation(CreateReturnMutation, {
    refetchQueries: ['LoansPage'],
  })

  const paginatedLoans = data?.loans
  const loans = paginatedLoans?.items ?? []

  const handleReturn = async (loanId: number) => {
    if (!confirm('Mark this loan as returned?')) return
    await createReturn({
      variables: {
        input: {
          loanId,
          operatorId: 0,
          returnDate: new Date().toISOString(),
        },
      },
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Loans</h1>
        <Link href="/operator/loans/new">
          <Button>New loan</Button>
        </Link>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : (
        <>
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Copy</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Loaned</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Due</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loans.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-400">
                      No loans found.
                    </td>
                  </tr>
                )}
                {loans.map((loan) => (
                  <tr key={loan.id} className={loan.isOverdue ? 'bg-red-50' : undefined}>
                    <td className="px-4 py-3 text-sm text-gray-900">{loan.user?.fullName ?? `User #${loan.userId}`}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">Copy #{loan.copyId}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(loan.loanDateTime as string).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(loan.expectedReturnDate as string).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {loan.isOverdue ? (
                        <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Overdue</span>
                      ) : loan.copy?.status === 'BORROWED' ? (
                        <span className="inline-flex rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">Active</span>
                      ) : (
                        <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Returned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {loan.copy?.status === 'BORROWED' && (
                        <Button variant="secondary" onClick={() => handleReturn(loan.id)}>
                          Return
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {paginatedLoans && paginatedLoans.totalPages > 1 && (
            <div className="mt-4 flex items-center gap-2">
              <Button variant="secondary" onClick={() => setPage((p) => p - 1)} disabled={page <= 1}>
                Previous
              </Button>
              <span className="text-sm text-gray-600">
                Page {paginatedLoans.page} of {paginatedLoans.totalPages}
              </span>
              <Button variant="secondary" onClick={() => setPage((p) => p + 1)} disabled={page >= paginatedLoans.totalPages}>
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
