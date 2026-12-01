import { NextRequest, NextResponse } from 'next/server'
import { decodeJwtPayload } from '@/lib/auth/jwt'

// The refresh cookie is scoped to /api/auth/refresh, so the proxy cannot tell
// whether it exists; that route renews the session or falls back to /login.
function redirectToRefresh(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const url = req.nextUrl.clone()
  url.pathname = '/api/auth/refresh'
  url.search = ''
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
  const decoded = token ? decodeJwtPayload(token) : null
  const payload = decoded && decoded.exp * 1000 > Date.now() ? decoded : null

  // A provisional password blocks access until it is changed.
  if (payload?.mustChangePassword) {
    return redirectTo(req, '/alterar-senha')
  }

  // The catalog is public; it stays in the matcher only so users with a
  // provisional password are still funneled to /alterar-senha above.
  if (pathname.startsWith('/catalogo')) {
    return NextResponse.next()
  }

  if (pathname.startsWith('/operator')) {
    if (!payload) return redirectToRefresh(req)
    if (payload.entityType !== 'operator' || payload.role !== 'OPERATOR') {
      // Authenticated but not an operator: bounce to their own area instead
      // of the login page, which would loop for an already-valid session.
      return redirectTo(req, payload.entityType === 'user' ? '/minha-area' : '/')
    }
    return NextResponse.next()
  }

  if (pathname.startsWith('/minha-area')) {
    if (!payload) return redirectToRefresh(req)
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
