import { notFound } from 'next/navigation'
import { getApolloClient } from '@/lib/apollo/client'
import { UserDocument } from '@/gql/__generated__/graphql'
import { UserForm } from '../../components/UserForm'

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const userId = Number(id)
  if (!Number.isInteger(userId)) notFound()

  const client = await getApolloClient()
  const { data } = await client.query({
    query: UserDocument,
    variables: { id: userId },
  })

  if (!data?.user) notFound()

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-brown-900 mb-6">Edit User</h1>
      <UserForm mode="edit" user={data.user} />
    </div>
  )
}
