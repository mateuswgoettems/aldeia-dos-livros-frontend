import { NextRequest, NextResponse } from 'next/server'
import { decodeJwtPayload } from '@/lib/auth/session'

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (!pathname.startsWith('/operator')) {
    return NextResponse.next()
  }

  const token = req.cookies.get('access_token')?.value
  if (!token) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname + req.nextUrl.search)
    return NextResponse.redirect(url)
  }

  const payload = decodeJwtPayload(token)
  if (
    !payload ||
    payload.entityType !== 'operator' ||
    payload.role !== 'OPERATOR'
  ) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname + req.nextUrl.search)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/operator/:path*'],
}
