import { NextRequest, NextResponse } from 'next/server'
import { rejectCrossSite } from '@/lib/auth/same-origin'
import { graphqlFetch } from '@/lib/auth/graphql-fetch'
import { describeAuthError } from '@/lib/auth/error-messages'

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
  const blocked = rejectCrossSite(req, { requireJson: true })
  if (blocked) return blocked

  const body = (await req.json().catch(() => null)) as {
    cpf: string
    fullName: string
    username: string
    email: string
    password: string
    phone?: string
  } | null
  if (!body) {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 })
  }
  const { cpf, fullName, username, email, password, phone } = body

  const json = await graphqlFetch<{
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
  }>(req, {
    query: SIGN_UP_MUTATION,
    variables: { input: { cpf, fullName, username, email, password, phone } },
  })
  if (json instanceof NextResponse) return json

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
    path: '/api/auth',
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60,
  })

  return res
}
