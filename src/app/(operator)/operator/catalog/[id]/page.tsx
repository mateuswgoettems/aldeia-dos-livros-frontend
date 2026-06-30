'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation } from '@apollo/client'
import Link from 'next/link'
import { graphql } from '@/gql/__generated__'
import { Button } from '@/components/ui/Button'

const PublicationQuery = graphql(`
  query Publication($id: Int!) {
    publication(id: $id) {
      id
      title
      publicationYear
      isbn
      publisher
      edition
      coverUrl
      publicationTypeId
      publicationType {
        id
        description
      }
      authors {
        id
        name
      }
      createdAt
      updatedAt
    }
  }
`)

const RemovePublicationMutation = graphql(`
  mutation RemovePublication($id: Int!) {
    removePublication(id: $id)
  }
`)

export default function PublicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const numId = parseInt(id, 10)

  const { data, loading } = useQuery(PublicationQuery, { variables: { id: numId } })
  const [remove, { loading: removing }] = useMutation(RemovePublicationMutation, {
    refetchQueries: ['Publications'],
    onCompleted: () => router.push('/operator/catalog'),
  })

  if (loading) return <p className="text-gray-500">Loading…</p>
  const pub = data?.publication
  if (!pub) return <p className="text-gray-500">Publication not found.</p>

  const handleDelete = async () => {
    if (!confirm(`Delete "${pub.title}"? This cannot be undone.`)) return
    await remove({ variables: { id: numId } })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link href="/operator/catalog" className="text-sm text-indigo-600 hover:underline">
            ← Back to catalog
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">{pub.title}</h1>
        </div>
        <div className="flex gap-2">
          <Link href={`/operator/catalog/${pub.id}/copies`}>
            <Button variant="secondary">Copies</Button>
          </Link>
          <Link href={`/operator/catalog/${pub.id}/edit`}>
            <Button variant="secondary">Edit</Button>
          </Link>
          <Button variant="ghost" loading={removing} onClick={handleDelete} className="text-red-600 hover:text-red-700">
            Delete
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 max-w-lg">
        <div>
          <dt className="text-xs font-medium uppercase text-gray-500">Year</dt>
          <dd className="mt-1 text-sm text-gray-900">{pub.publicationYear}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase text-gray-500">Type</dt>
          <dd className="mt-1 text-sm text-gray-900">{pub.publicationType?.description ?? '—'}</dd>
        </div>
        {pub.isbn && (
          <div>
            <dt className="text-xs font-medium uppercase text-gray-500">ISBN</dt>
            <dd className="mt-1 text-sm text-gray-900">{pub.isbn}</dd>
          </div>
        )}
        {pub.publisher && (
          <div>
            <dt className="text-xs font-medium uppercase text-gray-500">Publisher</dt>
            <dd className="mt-1 text-sm text-gray-900">{pub.publisher}</dd>
          </div>
        )}
        {pub.edition && (
          <div>
            <dt className="text-xs font-medium uppercase text-gray-500">Edition</dt>
            <dd className="mt-1 text-sm text-gray-900">{pub.edition}</dd>
          </div>
        )}
        {(pub.authors?.length ?? 0) > 0 && (
          <div className="col-span-2">
            <dt className="text-xs font-medium uppercase text-gray-500">Authors</dt>
            <dd className="mt-1 text-sm text-gray-900">{pub.authors?.map((a) => a.name).join(', ')}</dd>
          </div>
        )}
      </dl>
    </div>
  )
}
