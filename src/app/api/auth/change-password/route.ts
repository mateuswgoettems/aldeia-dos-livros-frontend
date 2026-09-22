import { NextRequest, NextResponse } from 'next/server'
import { visitorHeaders } from '@/lib/auth/forward-visitor'
import { describeAuthError } from '@/lib/auth/error-messages'

const GRAPHQL_URL =
  process.env.GRAPHQL_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_GRAPHQL_URL ??
  ''
const IS_PROD = process.env.NODE_ENV === 'production'

const CHANGE_PASSWORD_MUTATION = `
  mutation ChangePassword($input: ChangePasswordInput!) {
    changePassword(input: $input) {
      accessToken
      refreshToken
      entityType
      role
      mustChangePassword
    }
  }
`

export async function POST(req: NextRequest) {
  const token = req.cookies.get('access_token')?.value
  if (!token) {
    return NextResponse.json(
      { error: 'Sua sessão expirou. Entre novamente.' },
      { status: 401 },
    )
  }

  const { currentPassword, newPassword } = (await req.json()) as {
    currentPassword: string
    newPassword: string
  }

  const gqlRes = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...visitorHeaders(req),
    },
    body: JSON.stringify({
      query: CHANGE_PASSWORD_MUTATION,
      variables: { input: { currentPassword, newPassword } },
    }),
  })

  const json = (await gqlRes.json()) as {
    data?: {
      changePassword: {
        accessToken: string
        refreshToken: string
        entityType: string
        role: string
        mustChangePassword: boolean
      }
    }
    errors?: { message: string; extensions?: { code: string } }[]
  }

  if (json.errors || !json.data?.changePassword) {
    const { status, message } = describeAuthError('changePassword', json.errors)
    return NextResponse.json({ error: message }, { status })
  }

  const { accessToken, refreshToken, entityType } = json.data.changePassword
  const res = NextResponse.json({ ok: true, entityType })

  // Same cookie contract as the login route: the fresh tokens replace the
  // ones carrying the stale mustChangePassword claim.
  res.cookies.set('access_token', accessToken, {
    path: '/',
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 15 * 60,
  })

  res.cookies.set('refresh_token', refreshToken, {
    path: '/api/auth/refresh',
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60,
  })

  return res
}
