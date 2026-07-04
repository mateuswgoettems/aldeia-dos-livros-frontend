import { getApolloClient } from '@/lib/apollo/client'
import { getSession } from '@/lib/auth/session'
import { LoanDocument } from '@/gql/__generated__/graphql'
import { ReturnForm } from '../components/ReturnForm'
import { Badge } from '@/components/ui/Badge'
import Link from 'next/link'
import { format } from 'date-fns'
import { redirect } from 'next/navigation'

export default async function LoanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [session, client] = await Promise.all([
    getSession(),
    getApolloClient(),
  ])

  if (!session) redirect('/login')

  const { data } = await client.query({
    query: LoanDocument,
    variables: { id: Number(id) },
  })
  const loan = data.loan

  return (
    <div className="p-8">
      <Link href="/operator/loans" className="text-sm text-terracotta hover:underline mb-4 block">
        ← Loans
      </Link>
      <div className="flex items-start justify-between mb-6">
        <h1 className="font-serif text-3xl text-brown-900">Loan #{loan.id}</h1>
        <Badge variant={loan.isOverdue ? 'error' : 'success'}>
          {loan.isOverdue ? 'Overdue' : 'Active'}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-6 max-w-lg mb-8">
        <div>
          <p className="text-xs text-brown-600 uppercase tracking-wide">User</p>
          <p className="text-brown-900 mt-1">{loan.user?.fullName ?? '—'}</p>
          <p className="text-brown-600 text-sm">{loan.user?.email}</p>
        </div>
        <div>
          <p className="text-xs text-brown-600 uppercase tracking-wide">Copy</p>
          <p className="text-brown-900 mt-1">#{loan.copyId}</p>
        </div>
        <div>
          <p className="text-xs text-brown-600 uppercase tracking-wide">Loaned on</p>
          <p className="text-brown-900 mt-1">{format(new Date(loan.loanDateTime as string), 'MMM dd, yyyy')}</p>
        </div>
        <div>
          <p className="text-xs text-brown-600 uppercase tracking-wide">Expected return</p>
          <p className="text-brown-900 mt-1">{format(new Date(loan.expectedReturnDate as string), 'MMM dd, yyyy')}</p>
        </div>
      </div>

      <div className="border-t border-brown-200 pt-6">
        <h2 className="font-serif text-xl text-brown-900 mb-4">Register Return</h2>
        <ReturnForm loanId={loan.id} operatorId={session.sub} />
      </div>
    </div>
  )
}
