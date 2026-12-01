import { NextRequest, NextResponse } from 'next/server'
import { rejectCrossSite } from '@/lib/auth/same-origin'
import { UPSTREAM_TIMEOUT_MS } from '@/lib/auth/graphql-fetch'
import { visitorHeaders } from '@/lib/auth/forward-visitor'
import { graphqlServerUrl } from '@/lib/env'
import { clientInfoHeaders } from '@/lib/apollo/client-info'

const LOGOUT_MUTATION = `mutation Logout { logout }`

const REFRESH_MUTATION = `
  mutation RefreshToken($token: String!) {
    refreshToken(token: $token) {
      accessToken
      refreshToken
    }
  }
`

export async function POST(req: NextRequest) {
  const blocked = rejectCrossSite(req, { requireJson: false })
  if (blocked) return blocked

  let token = req.cookies.get('access_token')?.value
  const refreshToken = req.cookies.get('refresh_token')?.value

  // Dropping the cookies only makes the browser forget the tokens; the
  // mutation is what stops them from working. Failures are swallowed: an
  // expired session and an unreachable API both end the same way, with the
  // user signed out locally.
  try {
    const url = graphqlServerUrl()
    // The access token lives 15 min; the refresh keeps the same session id,
    // so renewing first lets the logout revoke the session.
    if (!token && refreshToken) {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...clientInfoHeaders('server'),
          ...visitorHeaders(req),
        },
        body: JSON.stringify({
          query: REFRESH_MUTATION,
          variables: { token: refreshToken },
        }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      })
      const json = await res.json()
      token = json?.data?.refreshToken?.accessToken
    }
    if (token) {
      await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...clientInfoHeaders('server'),
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query: LOGOUT_MUTATION }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      })
    }
  } catch {
    // Nothing to do: the cookies go either way.
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.delete({ name: 'access_token', path: '/' })
  // A deletion only matches a cookie with the same path.
  res.cookies.delete({ name: 'refresh_token', path: '/api/auth' })
  // Legacy path of existing browsers; remove 7 days after deploy.
  res.headers.append('Set-Cookie', 'refresh_token=; Path=/api/auth/refresh; Max-Age=0')
  return res
}
