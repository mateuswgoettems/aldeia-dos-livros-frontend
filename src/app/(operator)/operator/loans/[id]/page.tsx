import { getApolloClient } from '@/lib/apollo/client'
import { getSession } from '@/lib/auth/session'
import { LoanDocument, PublicationDocument } from '@/gql/__generated__/graphql'
import { ReturnForm } from '../components/ReturnForm'
import { Badge } from '@/components/ui/Badge'
import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { redirect } from 'next/navigation'
import { CheckCircle2 } from 'lucide-react'

export default async function LoanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [session, client] = await Promise.all([getSession(), getApolloClient()])

  if (!session) redirect('/login')

  const { data } = await client.query({
    query: LoanDocument,
    variables: { id: Number(id) },
  })
  const loan = data.loan
  const isReturned = loan.copy?.status === 'AVAILABLE'

  const pubResult = loan.copy?.publicationId
    ? await client.query({
        query: PublicationDocument,
        variables: { id: loan.copy.publicationId },
      })
    : null
  const publication = pubResult?.data.publication

  const fmt = (date: string) => format(new Date(date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })

  const status = isReturned ? 'default' : loan.isOverdue ? 'error' : 'success'
  const statusLabel = isReturned ? 'Devolvido' : loan.isOverdue ? 'Em atraso' : 'Ativo'

  return (
    <div className="p-8 max-w-2xl">
      <Link href="/operator/loans" className="text-sm text-terracotta hover:underline mb-4 block">
        ← Empréstimos
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-brown-900">Empréstimo #{loan.id}</h1>
          {publication && (
            <p className="text-brown-600 mt-1 font-sans">{publication.title}</p>
          )}
        </div>
        <Badge variant={status}>{statusLabel}</Badge>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div>
          <p className="text-xs text-brown-600 uppercase tracking-wide">Usuário</p>
          <p className="text-brown-900 mt-1">{loan.user?.fullName ?? '—'}</p>
          <p className="text-brown-600 text-sm">{loan.user?.email}</p>
        </div>
        <div>
          <p className="text-xs text-brown-600 uppercase tracking-wide">Exemplar</p>
          <p className="text-brown-900 mt-1 font-mono">{loan.copy?.id ?? loan.copyId}</p>
        </div>
        <div>
          <p className="text-xs text-brown-600 uppercase tracking-wide">Emprestado em</p>
          <p className="text-brown-900 mt-1">{fmt(loan.loanDateTime as string)}</p>
        </div>
        <div>
          <p className="text-xs text-brown-600 uppercase tracking-wide">Devolução prevista</p>
          <p className="text-brown-900 mt-1">{fmt(loan.expectedReturnDate as string)}</p>
        </div>

      </div>

      <div className="border-t border-brown-200 pt-6">
        {isReturned ? (
          <div className="flex items-center gap-3 text-green-700">
            <CheckCircle2 size={20} />
            <p className="font-sans font-medium">Este exemplar já foi devolvido.</p>
          </div>
        ) : (
          <>
            <h2 className="font-serif text-xl text-brown-900 mb-4">Registrar Devolução</h2>
            <ReturnForm loanId={loan.id} operatorId={session.sub} />
          </>
        )}
      </div>
    </div>
  )
}
