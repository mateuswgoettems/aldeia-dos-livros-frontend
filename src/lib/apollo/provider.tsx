'use client'

import {
  ApolloClient,
  ApolloProvider as BaseProvider,
  InMemoryCache,
  HttpLink,
  from,
} from '@apollo/client'
import { useMemo } from 'react'
import { authLink, errorLink } from './links'
import { clientInfoHeaders } from './client-info'

function makeClient() {
  return new ApolloClient({
    link: from([
      errorLink,
      authLink,
      new HttpLink({
        uri: process.env.NEXT_PUBLIC_GRAPHQL_URL,
        headers: clientInfoHeaders('browser'),
      }),
    ]),
    cache: new InMemoryCache({
      typePolicies: {
        Publication: { keyFields: ['id'] },
        Loan: { keyFields: ['id'] },
        Copy: { keyFields: ['id'] },
        User: { keyFields: ['id'] },
        Operator: { keyFields: ['id'] },
      },
    }),
    defaultOptions: {
      watchQuery: { fetchPolicy: 'cache-first' },
    },
  })
}

export function ApolloProvider({ children }: { children: React.ReactNode }) {
  const client = useMemo(() => makeClient(), [])
  return <BaseProvider client={client}>{children}</BaseProvider>
}
