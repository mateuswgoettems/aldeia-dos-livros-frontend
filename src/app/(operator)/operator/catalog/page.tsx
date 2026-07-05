import { getApolloClient } from '@/lib/apollo/client'
import { PublicationsDocument } from '@/gql/__generated__/graphql'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'

interface SearchParams { page?: string; search?: string }

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const page = Number(params.page ?? 1)
  const search = params.search ?? ''

  const client = await getApolloClient()
  const { data } = await client.query({
    query: PublicationsDocument,
    variables: {
      pagination: { page, limit: 20 },
      filter: search ? { title: search } : undefined,
    },
  })

  const { items, total, totalPages } = data.publications

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-brown-900">Catálogo</h1>
          <p className="text-brown-600 text-sm mt-1">{total} publicações</p>
        </div>
        <Link
          href="/operator/catalog/new"
          className="inline-flex items-center gap-2 bg-terracotta text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-terracotta-dark transition-colors"
        >
          <Plus size={16} />
          Nova Publicação
        </Link>
      </div>

      <form className="mb-6">
        <input
          name="search"
          defaultValue={search}
          placeholder="Buscar por título..."
          className="w-full max-w-sm rounded-lg border border-brown-200 px-3 py-2 text-sm text-brown-900 placeholder-brown-400 focus:outline-none focus:border-terracotta"
        />
      </form>

      <div className="bg-white rounded-xl border border-brown-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-cream-dark border-b border-brown-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-brown-900">Título</th>
              <th className="text-left px-4 py-3 font-medium text-brown-900">Autores</th>
              <th className="text-left px-4 py-3 font-medium text-brown-900">Tipo</th>
              <th className="text-left px-4 py-3 font-medium text-brown-900">Ano</th>
              <th className="text-left px-4 py-3 font-medium text-brown-900">ISBN</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-dark">
            {items.map((pub) => (
              <tr key={pub.id} className="hover:bg-cream transition-colors">
                <td className="px-4 py-3 font-medium text-brown-900">{pub.title}</td>
                <td className="px-4 py-3 text-brown-600 text-xs">
                  {pub.authors?.map((a) => a.name).join(', ') || '—'}
                </td>
                <td className="px-4 py-3">
                  <Badge>{pub.publicationType?.description ?? '—'}</Badge>
                </td>
                <td className="px-4 py-3 text-brown-600">{pub.publicationYear}</td>
                <td className="px-4 py-3 text-brown-600">{pub.isbn ?? '—'}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/operator/catalog/${pub.id}`} className="text-terracotta hover:underline">
                    Ver
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="text-center py-12 text-brown-600">Nenhuma publicação encontrada.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-brown-600">Página {page} de {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`?page=${page - 1}${search ? `&search=${search}` : ''}`}
                className="px-3 py-1 border border-brown-200 rounded-lg text-brown-900 hover:bg-cream-dark"
              >
                Anterior
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`?page=${page + 1}${search ? `&search=${search}` : ''}`}
                className="px-3 py-1 border border-brown-200 rounded-lg text-brown-900 hover:bg-cream-dark"
              >
                Próximo
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
