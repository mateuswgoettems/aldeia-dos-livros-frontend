import { getApolloClient } from '@/lib/apollo/client'
import { PublicationDocument } from '@/gql/__generated__/graphql'
import { PublicationForm } from '../../components/PublicationForm'

export default async function EditPublicationPage({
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
      <h1 className="font-serif text-3xl text-brown-900 mb-6">Editar Publicação</h1>
      <PublicationForm
        publicationId={pub.id}
        defaultCoverUrl={pub.coverUrl ?? null}
        defaultValues={{
          title: pub.title,
          publicationYear: pub.publicationYear,
          isbn: pub.isbn ?? '',
          publisher: pub.publisher ?? '',
          edition: pub.edition ?? '',
          publicationTypeId: pub.publicationTypeId,
        }}
        defaultAuthors={pub.authors?.map((a) => ({ id: a.id, name: a.name })) ?? []}
      />
    </div>
  )
}
