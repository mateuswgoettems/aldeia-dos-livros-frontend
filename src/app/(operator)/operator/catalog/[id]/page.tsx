import { getApolloClient } from '@/lib/apollo/client'
import { PublicationDocument } from '@/gql/__generated__/graphql'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { Edit, Copy } from 'lucide-react'

export default async function PublicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const client = await getApolloClient()
  const { data } = await client.query({
    query: PublicationDocument,
    variables: { id: Number(id) },
  })
  const pub = data.publication

  return (
    <div className="p-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <Link href="/operator/catalog" className="text-sm text-terracotta hover:underline mb-2 block">
            ← Catalog
          </Link>
          <h1 className="font-serif text-3xl text-brown-900">{pub.title}</h1>
          <div className="flex items-center gap-2 mt-2">
            <Badge>{pub.publicationType?.description ?? '—'}</Badge>
            <span className="text-sm text-brown-600">{pub.publicationYear}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/operator/catalog/${pub.id}/edit`}
            className="inline-flex items-center gap-2 border border-brown-200 text-brown-900 px-3 py-2 rounded-lg text-sm hover:bg-cream-dark transition-colors"
          >
            <Edit size={14} />
            Edit
          </Link>
          <Link
            href={`/operator/catalog/${pub.id}/copies`}
            className="inline-flex items-center gap-2 bg-terracotta text-white px-3 py-2 rounded-lg text-sm hover:bg-terracotta-dark transition-colors"
          >
            <Copy size={14} />
            Manage Copies
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 max-w-lg">
        {pub.isbn && (
          <div>
            <p className="text-xs text-brown-600 uppercase tracking-wide">ISBN</p>
            <p className="text-brown-900 mt-1">{pub.isbn}</p>
          </div>
        )}
        {pub.publisher && (
          <div>
            <p className="text-xs text-brown-600 uppercase tracking-wide">Publisher</p>
            <p className="text-brown-900 mt-1">{pub.publisher}</p>
          </div>
        )}
        {pub.edition && (
          <div>
            <p className="text-xs text-brown-600 uppercase tracking-wide">Edition</p>
            <p className="text-brown-900 mt-1">{pub.edition}</p>
          </div>
        )}
      </div>

      {pub.authors && pub.authors.length > 0 && (
        <div className="mt-6">
          <h2 className="font-serif text-lg text-brown-900 mb-3">Authors</h2>
          <ul className="space-y-1">
            {pub.authors.map((a) => (
              <li key={a.id} className="text-brown-900 text-sm">{a.name}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
