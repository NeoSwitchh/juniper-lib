/**
 * Server-side guard helpers for server components / layouts. `proxy.ts`
 * already enforces access before render; call `requireAccess` in a page or
 * layout as a second line of defence (and to get the signed-in user).
 */
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { users } from "@/lib/data/users"
import { decideAccess } from "@/lib/auth/access"
import { decodeAccessToken, SESSION_COOKIE } from "@/lib/auth/session"
import type { JwtClaims, User } from "@/lib/types/auth"

export interface ServerSession {
  user: User
  claims: JwtClaims
}

/** Current mock session from the request cookie, or null if signed out/expired. */
export async function getServerSession(): Promise<ServerSession | null> {
  const store = await cookies()
  const claims = decodeAccessToken(store.get(SESSION_COOKIE)?.value)
  if (!claims) return null
  const user = users.find((u) => u.id === claims.sub && u.active)
  return user ? { user, claims } : null
}

/**
 * Enforces the Required Access Level of `pathname` (see `routeRules`).
 * Redirects to /login or /forbidden when not allowed; returns the session
 * (null only for public routes).
 */
export async function requireAccess(pathname: string): Promise<ServerSession | null> {
  const session = await getServerSession()
  const decision = decideAccess(pathname, session?.user.role ?? null)
  if (decision.kind === "redirect") redirect(decision.to)
  return session
}
