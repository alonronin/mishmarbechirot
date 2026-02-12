import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PROTECTED_PATHS = [
  '/dashboard',
  '/hq',
  '/management',
  '/regional',
  '/protocols-management',
  '/protocols',
  '/telemarketing',
]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isProtected = PROTECTED_PATHS.some((path) => pathname.startsWith(path))
  if (!isProtected) {
    return NextResponse.next()
  }

  // Check token existence only — never validate in proxy
  const token = request.cookies.get('payload-token')?.value
  if (!token) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const proxyConfig = {
  matcher: [
    '/((?!api|admin|\\.well-known|_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt).*)',
  ],
}
