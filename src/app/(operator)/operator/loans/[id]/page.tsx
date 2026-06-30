import { getApolloClient } from '@/lib/apollo/client'
import { graphql } from '@/gql/__generated__'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { ReturnForm } from '../components/ReturnForm'

const LoanDocument = graphql(`
  query Loan($id: Int!) {
    loan(id: $id) {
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
  }
`)

export default async function LoanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const client = await getApolloClient()
  const { data } = await client.query({
    query: LoanDocument,
    variables: { id: Number(id) },
  })
  const loan = data.loan
  const isActive = loan.copy?.status === 'BORROWED'

  return (
    <div className="p-8">
      <Link href="/operator/loans" className="text-sm text-[#C4522A] hover:underline mb-2 block">
        ← Loans
      </Link>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#2C1810]">Loan #{loan.id}</h1>
          <div className="mt-2">
            {loan.isOverdue ? (
              <Badge variant="error">Overdue</Badge>
            ) : isActive ? (
              <Badge variant="warning">Active</Badge>
            ) : (
              <Badge variant="success">Returned</Badge>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 max-w-lg mb-8">
        <div>
          <p className="text-xs text-[#7A4419] uppercase tracking-wide">User</p>
          <p className="text-[#2C1810] mt-1">{loan.user?.fullName ?? `User #${loan.userId}`}</p>
          {loan.user && <p className="text-xs text-[#7A4419]">{loan.user.email}</p>}
        </div>
        <div>
          <p className="text-xs text-[#7A4419] uppercase tracking-wide">Copy</p>
          <p className="text-[#2C1810] mt-1">Copy #{loan.copyId}</p>
          {loan.copy && (
            <Link href={`/operator/catalog/${loan.copy.publicationId}/copies`} className="text-xs text-[#C4522A] hover:underline">
              Publication #{loan.copy.publicationId}
            </Link>
          )}
        </div>
        <div>
          <p className="text-xs text-[#7A4419] uppercase tracking-wide">Loaned On</p>
          <p className="text-[#2C1810] mt-1">{new Date(loan.loanDateTime as string).toLocaleDateString()}</p>
        </div>
        <div>
          <p className="text-xs text-[#7A4419] uppercase tracking-wide">Due Date</p>
          <p className={`mt-1 ${loan.isOverdue ? 'text-red-600 font-medium' : 'text-[#2C1810]'}`}>
            {new Date(loan.expectedReturnDate as string).toLocaleDateString()}
          </p>
        </div>
      </div>

      {isActive && (
        <div>
          <h2 className="font-serif text-xl text-[#2C1810] mb-4">Register Return</h2>
          <ReturnForm loanId={loan.id} operatorId={loan.operatorId} />
        </div>
      )}
    </div>
  )
}
