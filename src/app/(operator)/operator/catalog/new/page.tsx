'use client'

import { useRouter } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { graphql } from '@/gql/__generated__'
import { PublicationForm } from '../components/PublicationForm'
import type { PublicationFormValues } from '../validators/publication'

const CreatePublicationMutation = graphql(`
  mutation CreatePublication($input: CreatePublicationInput!) {
    createPublication(input: $input) {
      id
      title
      publicationYear
    }
  }
`)

export default function NewPublicationPage() {
  const router = useRouter()
  const [createPublication] = useMutation(CreatePublicationMutation, {
    refetchQueries: ['Publications'],
  })

  const handleSubmit = async (values: PublicationFormValues) => {
    await createPublication({
      variables: {
        input: {
          title: values.title,
          publicationYear: values.publicationYear,
          publicationTypeId: values.publicationTypeId,
          isbn: values.isbn || undefined,
          publisher: values.publisher || undefined,
          edition: values.edition || undefined,
          authors: [],
        },
      },
    })
    router.push('/operator/catalog')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">New publication</h1>
      <PublicationForm onSubmit={handleSubmit} submitLabel="Create" />
    </div>
  )
}
