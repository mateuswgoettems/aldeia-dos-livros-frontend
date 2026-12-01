import { NextRequest, NextResponse } from 'next/server'
import { rejectCrossSite } from '@/lib/auth/same-origin'
import { graphqlFetch } from '@/lib/auth/graphql-fetch'
import { describeAuthError } from '@/lib/auth/error-messages'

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
  const blocked = rejectCrossSite(req, { requireJson: true })
  if (blocked) return blocked

  const body = (await req.json().catch(() => null)) as {
    email: string
    password: string
  } | null
  if (!body) {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 })
  }
  const { email, password } = body

  const json = await graphqlFetch<{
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
  }>(req, { query: LOGIN_MUTATION, variables: { input: { email, password } } })
  if (json instanceof NextResponse) return json

  if (json.errors || !json.data?.login) {
    const { status, message } = describeAuthError('login', json.errors)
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
    path: '/api/auth',
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60,
  })

  return res
}
