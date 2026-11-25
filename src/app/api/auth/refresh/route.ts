import { NextRequest, NextResponse } from 'next/server'
import { visitorHeaders } from '@/lib/auth/forward-visitor'

const GRAPHQL_URL =
  process.env.GRAPHQL_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_GRAPHQL_URL ??
  ''
const IS_PROD = process.env.NODE_ENV === 'production'
const REFRESH_COOKIE_PATH = '/api/auth/refresh'

const REFRESH_MUTATION = `
  mutation RefreshToken($token: String!) {
    refreshToken(token: $token) {
      accessToken
      refreshToken
    }
  }
`

type Tokens = { accessToken: string; refreshToken: string }

async function refreshTokens(req: NextRequest, refreshToken: string): Promise<Tokens | null> {
  const gqlRes = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...visitorHeaders(req) },
    body: JSON.stringify({
      query: REFRESH_MUTATION,
      variables: { token: refreshToken },
    }),
  })

  const json = (await gqlRes.json()) as {
    data?: { refreshToken: Tokens }
    errors?: unknown[]
  }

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
  const refreshToken = req.cookies.get('refresh_token')?.value
  if (!refreshToken) {
    return NextResponse.json({ error: 'No refresh token' }, { status: 401 })
  }

  const tokens = await refreshTokens(req, refreshToken)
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
  const redirect = sanitizeRedirect(req.nextUrl.searchParams.get('redirect'), req.url)
  const loginUrl = new URL('/login', req.url)
  loginUrl.searchParams.set('redirect', redirect)

  const refreshToken = req.cookies.get('refresh_token')?.value
  if (!refreshToken) return NextResponse.redirect(loginUrl)

  let tokens: Tokens | null
  try {
    tokens = await refreshTokens(req, refreshToken)
  } catch {
    return NextResponse.redirect(loginUrl)
  }

  if (!tokens) {
    const res = NextResponse.redirect(loginUrl)
    res.cookies.delete({ name: 'refresh_token', path: REFRESH_COOKIE_PATH })
    return res
  }

  const res = NextResponse.redirect(new URL(redirect, req.url))
  setAuthCookies(res, tokens)
  return res
}
