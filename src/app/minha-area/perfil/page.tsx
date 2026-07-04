import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getApolloClient } from '@/lib/apollo/client'
import { MeDocument } from '@/gql/__generated__/graphql'
import { ProfileCard } from './components/ProfileCard'

export default async function ProfilePage() {
  const client = await getApolloClient()
  const { data } = await client.query({ query: MeDocument })

  if (!data?.me) {
    throw new Error('Não foi possível carregar seus dados. Tente novamente.')
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/minha-area"
        className="inline-flex items-center gap-1.5 text-sm text-terracotta hover:text-terracotta-dark font-medium mb-6 transition-colors"
      >
        <ArrowLeft size={15} />
        Voltar para minha área
      </Link>
      <ProfileCard me={data.me} />
    </div>
  )
}
