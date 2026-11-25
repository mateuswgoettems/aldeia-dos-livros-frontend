import { NextRequest, NextResponse } from 'next/server'
import { UPSTREAM_TIMEOUT_MS } from '@/lib/auth/graphql-fetch'

const GRAPHQL_URL =
  process.env.GRAPHQL_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_GRAPHQL_URL ??
  ''

const LOGOUT_MUTATION = `mutation Logout { logout }`

export async function POST(req: NextRequest) {
  const token = req.cookies.get('access_token')?.value

  // Dropping the cookies only makes the browser forget the tokens; the
  // mutation is what stops them from working. Failures are swallowed: an
  // expired session and an unreachable API both end the same way, with the
  // user signed out locally.
  if (token) {
    try {
      await fetch(GRAPHQL_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query: LOGOUT_MUTATION }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      })
    } catch {
      // Nothing to do: the cookies go either way.
    }
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.delete({ name: 'access_token', path: '/' })
  // The refresh cookie is written to this path, and a deletion only matches a
  // cookie with the same path — without it the browser kept the cookie.
  res.cookies.delete({ name: 'refresh_token', path: '/api/auth/refresh' })
  return res
}
