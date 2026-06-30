import { getApolloClient } from '@/lib/apollo/client'
import { graphql } from '@/gql/__generated__'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'

const LoansDocument = graphql(`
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

interface SearchParams { page?: string }

export default async function LoansPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const page = Number(params.page ?? 1)
  const client = await getApolloClient()
  const { data } = await client.query({
    query: LoansDocument,
    variables: { pagination: { page, limit: 20 } },
  })

  const { items, total, totalPages } = data.loans

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#2C1810]">Loans</h1>
          <p className="text-[#7A4419] text-sm mt-1">{total} total</p>
        </div>
        <Link
          href="/operator/loans/new"
          className="inline-flex items-center gap-2 bg-[#C4522A] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#9E3F1F] transition-colors"
        >
          <Plus size={16} />
          New Loan
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#E8C4A0] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#F2EDE3] border-b border-[#E8C4A0]">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">User</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Copy</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Loaned</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Due</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EDE3]">
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[#7A4419]">No loans found.</td>
              </tr>
            )}
            {items.map((loan) => (
              <tr key={loan.id} className={`hover:bg-[#FAF7F2] transition-colors${loan.isOverdue ? ' bg-red-50' : ''}`}>
                <td className="px-4 py-3 text-[#2C1810]">{loan.user?.fullName ?? `User #${loan.userId}`}</td>
                <td className="px-4 py-3 text-[#7A4419]">Copy #{loan.copyId}</td>
                <td className="px-4 py-3 text-[#7A4419]">
                  {new Date(loan.loanDateTime as string).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-[#7A4419]">
                  {new Date(loan.expectedReturnDate as string).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  {loan.isOverdue ? (
                    <Badge variant="error">Overdue</Badge>
                  ) : loan.copy?.status === 'BORROWED' ? (
                    <Badge variant="warning">Active</Badge>
                  ) : (
                    <Badge variant="success">Returned</Badge>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/operator/loans/${loan.id}`} className="text-[#C4522A] hover:underline text-sm">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-[#7A4419]">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`?page=${page - 1}`} className="px-3 py-1 border border-[#E8C4A0] rounded-lg text-[#2C1810] hover:bg-[#F2EDE3]">
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link href={`?page=${page + 1}`} className="px-3 py-1 border border-[#E8C4A0] rounded-lg text-[#2C1810] hover:bg-[#F2EDE3]">
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
