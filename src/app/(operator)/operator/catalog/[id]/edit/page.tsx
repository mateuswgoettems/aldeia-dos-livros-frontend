'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation } from '@apollo/client'
import Link from 'next/link'
import { graphql } from '@/gql/__generated__'
import { PublicationForm } from '../../components/PublicationForm'
import type { PublicationFormValues } from '../../validators/publication'

const PublicationQuery = graphql(`
  query PublicationForEdit($id: Int!) {
    publication(id: $id) {
      id
      title
      publicationYear
      isbn
      publisher
      edition
      publicationTypeId
    }
  }
`)

const UpdatePublicationMutation = graphql(`
  mutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {
    updatePublication(id: $id, input: $input) {
      id
      title
      publicationYear
    }
  }
`)

export default function EditPublicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const numId = parseInt(id, 10)

  const { data, loading } = useQuery(PublicationQuery, { variables: { id: numId } })
  const [update] = useMutation(UpdatePublicationMutation, {
    refetchQueries: ['Publications', 'Publication'],
  })

  if (loading) return <p className="text-gray-500">Loading…</p>
  const pub = data?.publication
  if (!pub) return <p className="text-gray-500">Publication not found.</p>

  const handleSubmit = async (values: PublicationFormValues) => {
    await update({
      variables: {
        id: numId,
        input: {
          title: values.title,
          publicationYear: values.publicationYear,
          publicationTypeId: values.publicationTypeId,
          isbn: values.isbn || undefined,
          publisher: values.publisher || undefined,
          edition: values.edition || undefined,
        },
      },
    })
    router.push(`/operator/catalog/${numId}`)
  }

  return (
    <div>
      <Link href={`/operator/catalog/${numId}`} className="text-sm text-indigo-600 hover:underline">
        ← Back to publication
      </Link>
      <h1 className="mt-1 text-2xl font-bold text-gray-900 mb-6">Edit publication</h1>
      <PublicationForm
        defaultValues={{
          title: pub.title,
          publicationYear: pub.publicationYear,
          publicationTypeId: pub.publicationTypeId,
          isbn: pub.isbn ?? '',
          publisher: pub.publisher ?? '',
          edition: pub.edition ?? '',
        }}
        onSubmit={handleSubmit}
        submitLabel="Update"
      />
    </div>
  )
}
