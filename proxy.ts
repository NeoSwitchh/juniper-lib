import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { decideAccess } from "@/lib/auth/access"
import { decodeAccessToken, SESSION_COOKIE } from "@/lib/auth/session"

/**
 * Route-level access guard. Runs before every page render and enforces the
 * Required Access Level from `routeRules` (lib/auth/access.ts):
 * - `/` → /dashboard when signed in, else /login
 * - protected route while signed out → /login?next=<path>
 * - signed in but role too low → /forbidden?from=<path>
 * - /login while signed in → /dashboard
 *
 * Optimistic check against the (mock) session cookie only; pages may also
 * call `requireAccess()` from lib/auth/server.ts.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const token = request.cookies.get(SESSION_COOKIE)?.value
  const claims = decodeAccessToken(token)

  const decision = decideAccess(pathname, claims?.role ?? null, search)
  if (decision.kind === "allow") {
    const response = NextResponse.next()
    if (token && !claims) response.cookies.delete(SESSION_COOKIE)
    return response
  }

  const response = NextResponse.redirect(new URL(decision.to, request.url))
  // Drop stale/expired session cookies so the client agrees with the server.
  if (token && !claims) response.cookies.delete(SESSION_COOKIE)
  return response
}

export const config = {
  matcher: [
    // Everything except Next internals, API routes and static files.
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.[\\w]+$).*)",
  ],
}
