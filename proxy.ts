import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { decideAccess } from "@/lib/auth/access"
import { decodeAccessToken, SESSION_COOKIE } from "@/lib/auth/session"
import { users } from "@/lib/data/users"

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
  const decoded = decodeAccessToken(token)
  // A cookie whose `sub` doesn't match an active mock user is forged or stale:
  // treat it as signed out (and drop it) so server and client agree — otherwise
  // /login bounces it to /dashboard while the client renders a signed-out guard.
  const claims =
    decoded && users.some((u) => u.id === decoded.sub && u.active) ? decoded : null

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
