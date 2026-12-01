import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client'
import { cookies } from 'next/headers'
import { graphqlServerUrl } from '@/lib/env'
import { clientInfoHeaders } from './client-info'

export async function getApolloClient() {
  const cookieStore = await cookies()
  const token = cookieStore.get('access_token')?.value

  return new ApolloClient({
    ssrMode: true,
    link: new HttpLink({
      uri: graphqlServerUrl(),
      headers: {
        ...clientInfoHeaders('server'),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      fetch,
    }),
    cache: new InMemoryCache(),
    defaultOptions: {
      query: { fetchPolicy: 'network-only' },
    },
  })
}
