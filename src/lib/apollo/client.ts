import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client'
import { cookies } from 'next/headers'

export async function getApolloClient() {
  const cookieStore = await cookies()
  const token = cookieStore.get('access_token')?.value

  return new ApolloClient({
    ssrMode: true,
    link: new HttpLink({
      uri: process.env.GRAPHQL_INTERNAL_URL ?? process.env.NEXT_PUBLIC_GRAPHQL_URL,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      fetch,
    }),
    cache: new InMemoryCache(),
    defaultOptions: {
      query: { fetchPolicy: 'network-only' },
    },
  })
}
