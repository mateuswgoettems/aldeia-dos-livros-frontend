import { NextRequest, NextResponse } from 'next/server'
import { rejectCrossSite } from '@/lib/auth/same-origin'
import { graphqlFetch } from '@/lib/auth/graphql-fetch'
import { publicOrigin } from '@/lib/auth/public-origin'

const IS_PROD = process.env.NODE_ENV === 'production'
const REFRESH_COOKIE_PATH = '/api/auth'

const REFRESH_MUTATION = `
  mutation RefreshToken($token: String!) {
    refreshToken(token: $token) {
      accessToken
      refreshToken
    }
  }
`

type Tokens = { accessToken: string; refreshToken: string }

/** The tokens, null when the API rejects the refresh token, or an error response when it is unreachable. */
async function refreshTokens(
  req: NextRequest,
  refreshToken: string,
): Promise<Tokens | null | NextResponse> {
  const json = await graphqlFetch<{
    data?: { refreshToken: Tokens }
    errors?: unknown[]
  }>(req, { query: REFRESH_MUTATION, variables: { token: refreshToken } })
  if (json instanceof NextResponse) return json

  if (json.errors || !json.data?.refreshToken) return null
  return json.data.refreshToken
}

function setAuthCookies(res: NextResponse, { accessToken, refreshToken }: Tokens) {
  res.cookies.set('access_token', accessToken, {
    path: '/',
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 15 * 60,
  })

  res.cookies.set('refresh_token', refreshToken, {
    path: REFRESH_COOKIE_PATH,
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60,
  })
}

/** Only same-origin relative paths; `//host`, `/\host` and absolute URLs become `/`. */
function sanitizeRedirect(raw: string | null, base: string): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return '/'
  // URL parsing strips tabs/newlines, so `/\t/evil.com` would still escape the prefix check.
  const url = new URL(raw, base)
  if (url.origin !== new URL(base).origin) return '/'
  return url.pathname + url.search + url.hash
}

export async function POST(req: NextRequest) {
  const blocked = rejectCrossSite(req, { requireJson: false })
  if (blocked) return blocked

  const refreshToken = req.cookies.get('refresh_token')?.value
  if (!refreshToken) {
    return NextResponse.json({ error: 'No refresh token' }, { status: 401 })
  }

  const tokens = await refreshTokens(req, refreshToken)
  if (tokens instanceof NextResponse) return tokens
  if (!tokens) {
    return NextResponse.json({ error: 'Refresh failed' }, { status: 401 })
  }

  const res = NextResponse.json({ accessToken: tokens.accessToken })
  setAuthCookies(res, tokens)
  return res
}

// Navigations land here from the proxy when the access token is missing or
// expired: the refresh cookie is only sent to this path, so the proxy cannot
// see it. Renews the session and bounces back, or falls back to /login.
export async function GET(req: NextRequest) {
  // Not req.url: behind a proxy that is the bind address, and the redirect
  // would send the visitor to their own machine.
  const base = publicOrigin(req)
  const redirect = sanitizeRedirect(req.nextUrl.searchParams.get('redirect'), base)
  const loginUrl = new URL('/login', base)
  loginUrl.searchParams.set('redirect', redirect)

  const refreshToken = req.cookies.get('refresh_token')?.value
  if (!refreshToken) return NextResponse.redirect(loginUrl)

  const tokens = await refreshTokens(req, refreshToken)
  // API down: keep the refresh cookie, the session may still be valid.
  if (tokens instanceof NextResponse) return NextResponse.redirect(loginUrl)

  if (!tokens) {
    const res = NextResponse.redirect(loginUrl)
    res.cookies.delete({ name: 'refresh_token', path: REFRESH_COOKIE_PATH })
    return res
  }

  const res = NextResponse.redirect(new URL(redirect, base))
  setAuthCookies(res, tokens)
  return res
}
