import { getApolloClient } from '@/lib/apollo/client'
import { gql } from '@apollo/client'
import { Badge } from '@/components/ui/Badge'
import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Plus } from 'lucide-react'

// LoansDocument omits copy.code — define inline to include it
const LoansWithCodeDocument = gql`
  query LoansWithCode($pagination: PaginationInput, $filter: LoanFilterInput) {
    loans(pagination: $pagination, filter: $filter) {
      items {
        id
        copyId
        loanDateTime
        expectedReturnDate
        isOverdue
        returnDate
        user { id fullName }
        copy { id code publicationId status }
      }
      total
      page
      totalPages
    }
  }
`

type LoanItem = {
  id: number
  copyId: number
  loanDateTime: unknown
  expectedReturnDate: unknown
  isOverdue: boolean
  returnDate?: unknown | null
  user: { id: number; fullName: string } | null
  copy: { id: number; code: string; publicationId: number; status: string } | null
}

// The server knows which loans are overdue; asking it beats reading a page of
// active loans and filtering here, which missed the oldest ones — exactly the
// overdue ones — as soon as there were more active loans than fit in a page.
const OverdueLoansWithCodeDocument = gql`
  query OverdueLoansWithCode {
    overdueLoans {
      id
      copyId
      loanDateTime
      expectedReturnDate
      isOverdue
      returnDate
      user { id fullName }
      copy { id code publicationId status }
    }
  }
`

type LoansData = { loans: { items: LoanItem[]; total: number; page: number; totalPages: number } }

type OverdueLoansData = { overdueLoans: LoanItem[] }

interface SearchParams { page?: string; filter?: string }

export default async function LoansPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const page = Number(params.page ?? 1)
  const filter = params.filter

  const client = await getApolloClient()

  const isOverdueTab = filter === 'overdue'

  let items: LoanItem[]
  let total: number
  let totalPages: number

  if (isOverdueTab) {
    const { data } = await client.query<OverdueLoansData>({
      query: OverdueLoansWithCodeDocument,
    })
    items = data.overdueLoans
    total = items.length
    totalPages = 1
  } else {
    const { data } = await client.query<LoansData>({
      query: LoansWithCodeDocument,
      variables: {
        pagination: { page, limit: 20 },
        filter: filter === 'active' ? { status: 'ACTIVE' } : undefined,
      },
    })
    items = data.loans.items
    total = data.loans.total
    totalPages = data.loans.totalPages
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-brown-900">Empréstimos</h1>
          <p className="text-brown-600 text-sm mt-1">{total} no total</p>
        </div>
        <Link
          href="/operator/loans/new"
          className="inline-flex items-center gap-2 bg-terracotta text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-terracotta-dark transition-colors"
        >
          <Plus size={16} />
          Novo Empréstimo
        </Link>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { label: 'Todos', value: '' },
          { label: 'Ativos', value: 'active' },
          { label: 'Em atraso', value: 'overdue' },
        ].map(({ label, value }) => (
          <Link
            key={value}
            href={`?filter=${value}`}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              (filter ?? '') === value
                ? 'bg-terracotta text-white'
                : 'border border-brown-200 text-brown-900 hover:bg-cream-dark'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-brown-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-cream-dark border-b border-brown-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-brown-900">Usuário</th>
              <th className="text-left px-4 py-3 font-medium text-brown-900">Exemplar</th>
              <th className="text-left px-4 py-3 font-medium text-brown-900">Emprestado em</th>
              <th className="text-left px-4 py-3 font-medium text-brown-900">Devolução prevista</th>
              <th className="text-left px-4 py-3 font-medium text-brown-900">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-dark">
            {items.map((loan) => (
              <tr key={loan.id} className="hover:bg-cream">
                <td className="px-4 py-3 text-brown-900">{loan.user?.fullName ?? '—'}</td>
                <td className="px-4 py-3 font-mono text-brown-600">{loan.copy?.code ?? `#${loan.copyId}`}</td>
                <td className="px-4 py-3 text-brown-600">
                  {format(new Date(loan.loanDateTime as string), 'dd/MM/yyyy', { locale: ptBR })}
                </td>
                <td className="px-4 py-3 text-brown-600">
                  {format(new Date(loan.expectedReturnDate as string), 'dd/MM/yyyy', { locale: ptBR })}
                </td>
                <td className="px-4 py-3">
                  {loan.returnDate != null ? (
                    <Badge variant="default">Devolvido</Badge>
                  ) : loan.isOverdue ? (
                    <Badge variant="error">Em atraso</Badge>
                  ) : (
                    <Badge variant="success">Ativo</Badge>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/operator/loans/${loan.id}`}
                    className="text-terracotta hover:underline text-sm font-medium"
                  >
                    {loan.returnDate != null ? 'Detalhes' : 'Devolver'}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="text-center py-12 text-brown-600">Nenhum empréstimo encontrado.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-brown-600">Página {page} de {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`?page=${page - 1}${filter ? `&filter=${filter}` : ''}`}
                className="px-3 py-1 border border-brown-200 rounded-lg text-brown-900 hover:bg-cream-dark">
                Anterior
              </Link>
            )}
            {page < totalPages && (
              <Link href={`?page=${page + 1}${filter ? `&filter=${filter}` : ''}`}
                className="px-3 py-1 border border-brown-200 rounded-lg text-brown-900 hover:bg-cream-dark">
                Próximo
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
