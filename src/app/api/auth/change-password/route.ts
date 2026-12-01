import { NextRequest, NextResponse } from 'next/server'
import { rejectCrossSite } from '@/lib/auth/same-origin'
import { graphqlFetch } from '@/lib/auth/graphql-fetch'
import { describeAuthError } from '@/lib/auth/error-messages'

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
  const blocked = rejectCrossSite(req, { requireJson: true })
  if (blocked) return blocked

  const token = req.cookies.get('access_token')?.value
  if (!token) {
    return NextResponse.json(
      { error: 'Sua sessão expirou. Entre novamente.' },
      { status: 401 },
    )
  }

  const body = (await req.json().catch(() => null)) as {
    currentPassword: string
    newPassword: string
  } | null
  if (!body) {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 })
  }
  const { currentPassword, newPassword } = body

  const json = await graphqlFetch<{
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
  }>(
    req,
    {
      query: CHANGE_PASSWORD_MUTATION,
      variables: { input: { currentPassword, newPassword } },
    },
    token,
  )
  if (json instanceof NextResponse) return json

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
    path: '/api/auth',
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60,
  })

  return res
}
