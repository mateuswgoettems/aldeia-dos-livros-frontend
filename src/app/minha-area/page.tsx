import { getApolloClient } from '@/lib/apollo/client'
import { MeDocument, MyLoansDocument } from '@/gql/__generated__/graphql'
import { MyAreaContent } from './components/MyAreaContent'

export default async function MyAreaPage() {
  const client = await getApolloClient()

  const [meRes, loansRes] = await Promise.allSettled([
    client.query({ query: MeDocument }),
    client.query({ query: MyLoansDocument }),
  ])

  if (meRes.status === 'rejected' || !meRes.value.data?.me) {
    const reason = meRes.status === 'rejected' ? meRes.reason : 'me returned null'
    console.error('[MyAreaPage] me query failed:', reason)
    throw new Error('Não foi possível carregar seus dados. Tente novamente.')
  }

  if (loansRes.status === 'rejected') {
    console.error('[MyAreaPage] myLoans query failed:', loansRes.reason)
    throw new Error('Não foi possível carregar seus empréstimos. Tente novamente.')
  }

  return (
    <MyAreaContent me={meRes.value.data.me} loans={loansRes.value.data?.myLoans ?? []} />
  )
}
