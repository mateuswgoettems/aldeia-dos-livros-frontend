import { getApolloClient } from '@/lib/apollo/client'
import { LoansDocument } from '@/gql/__generated__/graphql'
import { Badge } from '@/components/ui/Badge'
import Link from 'next/link'
import { format } from 'date-fns'
import { Plus } from 'lucide-react'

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
  const { data } = await client.query({
    query: LoansDocument,
    variables: {
      pagination: { page, limit: 20 },
      filter: filter === 'active' ? { status: 'ACTIVE' } : undefined,
    },
  })

  const { items, total, totalPages } = data.loans

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#2C1810]">Empréstimos</h1>
          <p className="text-[#7A4419] text-sm mt-1">{total} no total</p>
        </div>
        <Link
          href="/operator/loans/new"
          className="inline-flex items-center gap-2 bg-[#C4522A] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#9E3F1F] transition-colors"
        >
          <Plus size={16} />
          Novo Empréstimo
        </Link>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { label: 'Todos', value: '' },
          { label: 'Ativos', value: 'active' },
        ].map(({ label, value }) => (
          <Link
            key={value}
            href={`?filter=${value}`}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              (filter ?? '') === value
                ? 'bg-[#C4522A] text-white'
                : 'border border-[#E8C4A0] text-[#2C1810] hover:bg-[#F2EDE3]'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#E8C4A0] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#F2EDE3] border-b border-[#E8C4A0]">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Usuário</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Exemplar</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Emprestado em</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Devolução prevista</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EDE3]">
            {items.map((loan) => (
              <tr key={loan.id} className="hover:bg-[#FAF7F2]">
                <td className="px-4 py-3 text-[#2C1810]">{loan.user?.fullName ?? '—'}</td>
                <td className="px-4 py-3 text-[#7A4419]">#{loan.copyId}</td>
                <td className="px-4 py-3 text-[#7A4419]">
                  {format(new Date(loan.loanDateTime as string), 'MMM dd, yyyy')}
                </td>
                <td className="px-4 py-3 text-[#7A4419]">
                  {format(new Date(loan.expectedReturnDate as string), 'MMM dd, yyyy')}
                </td>
                <td className="px-4 py-3">
                  {loan.copy?.status === 'AVAILABLE' ? (
                    <Badge variant="default">Devolvido</Badge>
                  ) : loan.isOverdue ? (
                    <Badge variant="error">Em atraso</Badge>
                  ) : (
                    <Badge variant="success">Ativo</Badge>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/operator/loans/${loan.id}`} className="text-[#C4522A] hover:underline">
                    Ver
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="text-center py-12 text-[#7A4419]">Nenhum empréstimo encontrado.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-[#7A4419]">Página {page} de {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`?page=${page - 1}${filter ? `&filter=${filter}` : ''}`}
                className="px-3 py-1 border border-[#E8C4A0] rounded-lg text-[#2C1810] hover:bg-[#F2EDE3]">
                Anterior
              </Link>
            )}
            {page < totalPages && (
              <Link href={`?page=${page + 1}${filter ? `&filter=${filter}` : ''}`}
                className="px-3 py-1 border border-[#E8C4A0] rounded-lg text-[#2C1810] hover:bg-[#F2EDE3]">
                Próximo
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
