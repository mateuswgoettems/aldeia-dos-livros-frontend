import { getApolloClient } from '@/lib/apollo/client'
import { PublicationDocument, CopiesDocument } from '@/gql/__generated__/graphql'
import { CopyList } from './components/CopyList'
import { AddCopyForm } from './components/AddCopyForm'
import Link from 'next/link'

export default async function CopiesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const pubId = Number(id)
  const client = await getApolloClient()

  const [pubResult, copiesResult] = await Promise.all([
    client.query({ query: PublicationDocument, variables: { id: pubId } }),
    client.query({ query: CopiesDocument, variables: { filter: { publicationId: pubId } } }),
  ])

  const pub = pubResult.data.publication
  const copies = copiesResult.data.copies

  return (
    <div className="p-8">
      <Link
        href={`/operator/catalog/${pubId}`}
        className="text-sm text-terracotta hover:underline mb-4 block"
      >
        ← {pub.title}
      </Link>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-brown-900">Exemplares</h1>
          <p className="text-brown-600 text-sm mt-1">{copies.length} exemplar{copies.length === 1 ? '' : 'es'}</p>
        </div>
        <AddCopyForm publicationId={pubId} />
      </div>
      <div className="bg-white rounded-xl border border-brown-200 overflow-hidden">
        <CopyList copies={copies} publicationId={pubId} />
      </div>
    </div>
  )
}
