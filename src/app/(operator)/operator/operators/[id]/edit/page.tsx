import { getApolloClient } from '@/lib/apollo/client'
import { OperatorDocument } from '@/gql/__generated__/graphql'
import { OperatorForm } from '../../components/OperatorForm'
import { notFound } from 'next/navigation'

export default async function EditOperatorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const client = await getApolloClient()
  const { data } = await client.query({ query: OperatorDocument, variables: { id: Number(id) } })

  if (!data?.operator) notFound()

  const op = data.operator

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-brown-900 mb-2">Edit Operator</h1>
      <p className="text-brown-600 text-sm mb-6">{op.fullName}</p>
      <OperatorForm
        mode="edit"
        operator={{ id: op.id, fullName: op.fullName, username: op.username, email: op.email }}
      />
    </div>
  )
}
