import { NextResponse, NextRequest } from 'next/server'

const STAFF_PATHS = [
  '/dashboard',
  '/hq',
  '/regional',
  '/protocols',
  '/protocols-management',
  '/telemarketing',
  '/management',
]
const OBSERVER_PATH_PATTERNS = [/^\/m\/[^/]+\/dashboard/, /^\/m\/[^/]+\/assignment/]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check staff-protected paths
  const isStaffProtected = STAFF_PATHS.some((path) => pathname.startsWith(path))
  if (isStaffProtected) {
    const token = request.cookies.get('payload-token')?.value
    if (!token) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirectTo', pathname)
      return NextResponse.redirect(loginUrl)
    }
    return NextResponse.next()
  }

  // Check observer-protected paths
  const isObserverProtected = OBSERVER_PATH_PATTERNS.some((pattern) => pattern.test(pathname))
  if (isObserverProtected) {
    const token = request.cookies.get('registrant-token')?.value
    if (!token) {
      // Extract the personal token from the URL to redirect back to verification
      const match = pathname.match(/^\/m\/([^/]+)/)
      const personalToken = match?.[1]
      if (personalToken) {
        return NextResponse.redirect(new URL(`/m/${personalToken}`, request.url))
      }
      return NextResponse.redirect(new URL('/', request.url))
    }
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const proxyConfig = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes)
     * - admin (Payload admin)
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico, sitemap.xml, robots.txt
     */
    '/((?!api|admin|\\.well-known|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}
