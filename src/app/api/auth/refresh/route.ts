import { NextRequest, NextResponse } from 'next/server'
import { visitorHeaders } from '@/lib/auth/forward-visitor'

const GRAPHQL_URL =
  process.env.GRAPHQL_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_GRAPHQL_URL ??
  ''
const IS_PROD = process.env.NODE_ENV === 'production'

const REFRESH_MUTATION = `
  mutation RefreshToken($token: String!) {
    refreshToken(token: $token) {
      accessToken
      refreshToken
    }
  }
`

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get('refresh_token')?.value
  if (!refreshToken) {
    return NextResponse.json({ error: 'No refresh token' }, { status: 401 })
  }

  const gqlRes = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...visitorHeaders(req) },
    body: JSON.stringify({
      query: REFRESH_MUTATION,
      variables: { token: refreshToken },
    }),
  })

  const json = (await gqlRes.json()) as {
    data?: { refreshToken: { accessToken: string; refreshToken: string } }
    errors?: unknown[]
  }

  if (json.errors || !json.data?.refreshToken) {
    return NextResponse.json({ error: 'Refresh failed' }, { status: 401 })
  }

  const { accessToken, refreshToken: newRefresh } = json.data.refreshToken
  const res = NextResponse.json({ accessToken })

  res.cookies.set('access_token', accessToken, {
    path: '/',
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 15 * 60,
  })

  res.cookies.set('refresh_token', newRefresh, {
    path: '/api/auth/refresh',
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60,
  })

  return res
}
