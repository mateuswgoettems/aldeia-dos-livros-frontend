import { NextRequest, NextResponse } from 'next/server'
import { visitorHeaders } from '@/lib/auth/forward-visitor'
import { graphqlServerUrl } from '@/lib/env'
import { clientInfoHeaders } from '@/lib/apollo/client-info'

export const UPSTREAM_TIMEOUT_MS = 10_000
const UNAVAILABLE = 'Serviço indisponível no momento. Tente novamente em instantes.'

/**
 * Calls the GraphQL API from an auth route handler. Resolves to the parsed
 * JSON, or to a ready JSON error response when the API is slow (504),
 * unreachable or answers with a non-JSON body (502).
 */
export async function graphqlFetch<T>(
  req: NextRequest,
  body: { query: string; variables?: Record<string, unknown> },
  token?: string,
): Promise<T | NextResponse> {
  try {
    const res = await fetch(graphqlServerUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...clientInfoHeaders('server'),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...visitorHeaders(req),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    })
    return (await res.json()) as T
  } catch (err) {
    const name = (err as { name?: string } | null)?.name
    const timedOut = name === 'TimeoutError' || name === 'AbortError'
    return NextResponse.json({ error: UNAVAILABLE }, { status: timedOut ? 504 : 502 })
  }
}
