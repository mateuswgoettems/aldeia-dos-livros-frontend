import {
  ApolloLink,
  Observable,
  FetchResult,
  Operation,
  NextLink,
} from '@apollo/client'
import { onError } from '@apollo/client/link/error'
import type { GraphQLErrors } from '@apollo/client/errors'

let refreshPromise: Promise<string | null> | null = null

export function isRefreshRunning(): boolean {
  return refreshPromise !== null
}

export function resetRefreshState(): void {
  refreshPromise = null
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

async function doRefresh(): Promise<string | null> {
  try {
    const res = await fetch('/api/auth/refresh', { method: 'POST' })
    if (!res.ok) return null
    const data = (await res.json()) as { accessToken: string }
    return data.accessToken
  } catch {
    return null
  }
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

export const authLink = new ApolloLink(
  (operation: Operation, forward: NextLink) => {
    const token = getCookie('access_token')
    if (token) {
      operation.setContext({
        headers: { Authorization: `Bearer ${token}` },
      })
    }
    return forward(operation)
  }
)

export const errorLink = onError(({ graphQLErrors, operation, forward }) => {
  const errors = graphQLErrors as GraphQLErrors | undefined
  const isUnauthenticated = errors?.some(
    (e) => e.extensions?.['code'] === 'UNAUTHENTICATED'
  )

  if (!isUnauthenticated) return

  return new Observable<FetchResult>((observer) => {
    refreshAccessToken().then((newToken) => {
      if (!newToken) {
        fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
          window.location.href = `/login?redirect=${encodeURIComponent(
            window.location.pathname + window.location.search
          )}`
        })
        observer.error(new Error('Session expired'))
        return
      }

      operation.setContext({
        headers: { Authorization: `Bearer ${newToken}` },
      })

      const subscriber = {
        next: observer.next.bind(observer),
        error: observer.error.bind(observer),
        complete: observer.complete.bind(observer),
      }
      forward(operation).subscribe(subscriber)
    })
  })
})
