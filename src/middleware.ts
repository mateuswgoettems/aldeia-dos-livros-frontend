import { NextRequest, NextResponse } from 'next/server'
import { decodeJwtPayload } from '@/lib/auth/session'

function redirectToLogin(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const url = req.nextUrl.clone()
  url.pathname = '/login'
  url.searchParams.set('redirect', pathname + search)
  return NextResponse.redirect(url)
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  const token = req.cookies.get('access_token')?.value

  if (pathname.startsWith('/catalogo')) {
    if (!token || !decodeJwtPayload(token)) {
      return redirectToLogin(req)
    }
    return NextResponse.next()
  }

  if (pathname.startsWith('/operator')) {
    if (!token) return redirectToLogin(req)

    const payload = decodeJwtPayload(token)
    if (!payload || payload.entityType !== 'operator' || payload.role !== 'OPERATOR') {
      return redirectToLogin(req)
    }
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/operator/:path*', '/catalogo/:path*', '/catalogo'],
}
