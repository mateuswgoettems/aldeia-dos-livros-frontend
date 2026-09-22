import { NextRequest, NextResponse } from 'next/server'
import { visitorHeaders } from '@/lib/auth/forward-visitor'
import { describeAuthError } from '@/lib/auth/error-messages'

const GRAPHQL_URL =
  process.env.GRAPHQL_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_GRAPHQL_URL ??
  ''
const IS_PROD = process.env.NODE_ENV === 'production'

const SIGN_UP_MUTATION = `
  mutation SignUp($input: SignUpInput!) {
    signUp(input: $input) {
      accessToken
      refreshToken
      entityType
      role
      mustChangePassword
    }
  }
`

export async function POST(req: NextRequest) {
  const { cpf, fullName, username, email, password, phone } =
    (await req.json()) as {
      cpf: string
      fullName: string
      username: string
      email: string
      password: string
      phone?: string
    }

  const gqlRes = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...visitorHeaders(req) },
    body: JSON.stringify({
      query: SIGN_UP_MUTATION,
      variables: {
        input: { cpf, fullName, username, email, password, phone },
      },
    }),
  })

  const json = (await gqlRes.json()) as {
    data?: {
      signUp: {
        accessToken: string
        refreshToken: string
        entityType: string
        role: string
        mustChangePassword: boolean
      }
    }
    errors?: { message: string; extensions?: { code: string } }[]
  }

  if (json.errors || !json.data?.signUp) {
    const { status, message } = describeAuthError('signup', json.errors)
    return NextResponse.json({ error: message }, { status })
  }

  const { accessToken, refreshToken, entityType } = json.data.signUp
  const res = NextResponse.json({ ok: true, entityType })

  // Same cookie contract as the login route: the account is created already
  // authenticated.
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
