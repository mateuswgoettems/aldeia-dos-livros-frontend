import { NextRequest, NextResponse } from 'next/server'
import { decodeJwtPayload } from '@/lib/auth/jwt'

function redirectToLogin(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const url = req.nextUrl.clone()
  url.pathname = '/login'
  url.searchParams.set('redirect', pathname + search)
  return NextResponse.redirect(url)
}

function redirectTo(req: NextRequest, pathname: string) {
  const url = req.nextUrl.clone()
  url.pathname = pathname
  url.search = ''
  return NextResponse.redirect(url)
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  const token = req.cookies.get('access_token')?.value
  const payload = token ? decodeJwtPayload(token) : null

  // A provisional password blocks the user areas until it is changed.
  if (payload?.mustChangePassword && payload.entityType === 'user') {
    return redirectTo(req, '/alterar-senha')
  }

  // The catalog is public; it stays in the matcher only so users with a
  // provisional password are still funneled to /alterar-senha above.
  if (pathname.startsWith('/catalogo')) {
    return NextResponse.next()
  }

  if (pathname.startsWith('/operator')) {
    if (!payload) return redirectToLogin(req)
    if (payload.entityType !== 'operator' || payload.role !== 'OPERATOR') {
      // Authenticated but not an operator: bounce to their own area instead
      // of the login page, which would loop for an already-valid session.
      return redirectTo(req, payload.entityType === 'user' ? '/minha-area' : '/')
    }
    return NextResponse.next()
  }

  if (pathname.startsWith('/minha-area')) {
    if (!payload) return redirectToLogin(req)
    if (payload.entityType !== 'user') {
      return redirectTo(req, payload.entityType === 'operator' ? '/operator' : '/')
    }
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/operator/:path*',
    '/catalogo/:path*',
    '/catalogo',
    '/minha-area/:path*',
    '/minha-area',
  ],
}
