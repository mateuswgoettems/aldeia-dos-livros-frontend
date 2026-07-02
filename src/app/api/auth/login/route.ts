import { NextRequest, NextResponse } from 'next/server'

const GRAPHQL_URL =
  process.env.GRAPHQL_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_GRAPHQL_URL ??
  ''
const IS_PROD = process.env.NODE_ENV === 'production'

const LOGIN_MUTATION = `
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
      refreshToken
      entityType
      role
      mustChangePassword
    }
  }
`

export async function POST(req: NextRequest) {
  const { email, password } = (await req.json()) as {
    email: string
    password: string
  }

  const gqlRes = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: LOGIN_MUTATION,
      variables: { input: { email, password } },
    }),
  })

  const json = (await gqlRes.json()) as {
    data?: {
      login: {
        accessToken: string
        refreshToken: string
        entityType: string
        role: string
        mustChangePassword?: boolean
      }
    }
    errors?: { message: string; extensions?: { code: string } }[]
  }

  if (json.errors || !json.data?.login) {
    const code = json.errors?.[0]?.extensions?.code
    const message = json.errors?.[0]?.message ?? 'Invalid credentials'
    const status = code === 'UNAUTHENTICATED' ? 401 : 400
    return NextResponse.json({ error: message }, { status })
  }

  const { accessToken, refreshToken, entityType, role, mustChangePassword } =
    json.data.login
  const res = NextResponse.json({
    ok: true,
    entityType,
    role,
    mustChangePassword: mustChangePassword ?? false,
  })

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
