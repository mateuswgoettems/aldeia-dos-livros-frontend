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
          <h1 className="font-serif text-3xl text-[#2C1810]">Catalog</h1>
          <p className="text-[#7A4419] text-sm mt-1">{total} publications</p>
        </div>
        <Link
          href="/operator/catalog/new"
          className="inline-flex items-center gap-2 bg-[#C4522A] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#9E3F1F] transition-colors"
        >
          <Plus size={16} />
          New Publication
        </Link>
      </div>

      <form className="mb-6">
        <input
          name="search"
          defaultValue={search}
          placeholder="Search by title..."
          className="w-full max-w-sm rounded-lg border border-[#E8C4A0] px-3 py-2 text-sm text-[#2C1810] placeholder-[#B87340] focus:outline-none focus:border-[#C4522A]"
        />
      </form>

      <div className="bg-white rounded-xl border border-[#E8C4A0] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#F2EDE3] border-b border-[#E8C4A0]">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Title</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Type</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Year</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">ISBN</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EDE3]">
            {items.map((pub) => (
              <tr key={pub.id} className="hover:bg-[#FAF7F2] transition-colors">
                <td className="px-4 py-3 font-medium text-[#2C1810]">{pub.title}</td>
                <td className="px-4 py-3">
                  <Badge>{pub.publicationType?.description ?? '—'}</Badge>
                </td>
                <td className="px-4 py-3 text-[#7A4419]">{pub.publicationYear}</td>
                <td className="px-4 py-3 text-[#7A4419]">{pub.isbn ?? '—'}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/operator/catalog/${pub.id}`} className="text-[#C4522A] hover:underline">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="text-center py-12 text-[#7A4419]">No publications found.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-[#7A4419]">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`?page=${page - 1}${search ? `&search=${search}` : ''}`}
                className="px-3 py-1 border border-[#E8C4A0] rounded-lg text-[#2C1810] hover:bg-[#F2EDE3]"
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`?page=${page + 1}${search ? `&search=${search}` : ''}`}
                className="px-3 py-1 border border-[#E8C4A0] rounded-lg text-[#2C1810] hover:bg-[#F2EDE3]"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
