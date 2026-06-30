import { getApolloClient } from '@/lib/apollo/client'
import { graphql } from '@/gql/__generated__'
import Link from 'next/link'
import { CopyList } from './components/CopyList'
import { AddCopyForm } from './components/AddCopyForm'

const CopiesDocument = graphql(`
  query CopiesByPublication($publicationId: Int) {
    copies(publicationId: $publicationId) {
      id
      publicationId
      status
      createdAt
      updatedAt
    }
  }
`)

export default async function CopiesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const publicationId = Number(id)
  const client = await getApolloClient()
  const { data } = await client.query({
    query: CopiesDocument,
    variables: { publicationId },
  })
  const copies = data.copies

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link href={`/operator/catalog/${id}`} className="text-sm text-[#C4522A] hover:underline mb-2 block">
            ← Publication
          </Link>
          <h1 className="font-serif text-3xl text-[#2C1810]">Copies</h1>
          <p className="text-[#7A4419] text-sm mt-1">{copies.length} cop{copies.length === 1 ? 'y' : 'ies'}</p>
        </div>
        <AddCopyForm publicationId={publicationId} />
      </div>
      <CopyList copies={copies} publicationId={publicationId} />
    </div>
  )
}
