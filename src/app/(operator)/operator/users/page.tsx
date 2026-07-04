import { getApolloClient } from '@/lib/apollo/client'
import { UsersPageDocument } from '@/gql/__generated__/graphql'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { UsersTable } from './components/UsersTable'

const PAGE_SIZE = 20

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)

  const client = await getApolloClient()
  const { data } = await client.query({
    query: UsersPageDocument,
    variables: { pagination: { page, limit: PAGE_SIZE } },
  })

  const { items: users = [], total = 0, totalPages = 1 } = data?.users ?? {}

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-brown-900">Usuários</h1>
          <p className="text-brown-600 text-sm mt-1">{total} cadastrados</p>
        </div>
        <Link
          href="/operator/users/new"
          className="flex items-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Novo Usuário
        </Link>
      </div>

      {users.length === 0 ? (
        <p className="text-brown-600 text-sm">Nenhum usuário cadastrado.</p>
      ) : (
        <UsersTable users={users} />
      )}

      {totalPages > 1 && (
        <div className="flex items-center gap-3 mt-4 text-sm">
          {page > 1 && (
            <Link href={`/operator/users?page=${page - 1}`} className="text-terracotta hover:text-terracotta-dark font-medium">
              ← Anterior
            </Link>
          )}
          <span className="text-brown-600">
            Página {page} de {totalPages}
          </span>
          {page < totalPages && (
            <Link href={`/operator/users?page=${page + 1}`} className="text-terracotta hover:text-terracotta-dark font-medium">
              Próximo →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
