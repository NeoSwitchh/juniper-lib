/**
 * Route-level access rules. Pure and isomorphic: used by `proxy.ts`
 * (server, before render), server components and client components.
 */
import type { AccessLevel, Role } from "@/lib/types/auth"

export const STAFF_ROLES: readonly Role[] = ["admin", "legal_partner", "associate", "reviewer"]

/** Whether a role satisfies a route's required access level. */
export function hasAccess(role: Role | null, level: AccessLevel): boolean {
  switch (level) {
    case "public":
      return true
    case "authenticated":
      return role !== null
    case "staff":
      return role !== null && STAFF_ROLES.includes(role)
    case "admin":
      return role === "admin"
    case "admin_or_auditor":
      return role === "admin" || role === "auditor"
  }
}

export const LOGIN_PATH = "/login"
export const HOME_PATH = "/dashboard"
export const FORBIDDEN_PATH = "/forbidden"

export interface RouteRule {
  /** Path prefix; matches the exact path and anything below it. */
  prefix: string
  access: AccessLevel
  /** Public page that signed-in users are bounced away from (e.g. /login). */
  guestOnly?: boolean
}

/**
 * Required Access Level per route (from the page table). Most specific
 * prefix wins. Anything not listed falls back to DEFAULT_ACCESS (deny by
 * default: new pages are protected until explicitly opened up).
 */
export const routeRules: readonly RouteRule[] = [
  { prefix: "/login", access: "public", guestOnly: true },
  { prefix: "/reset-password", access: "public" },
  { prefix: "/dashboard", access: "authenticated" },
  { prefix: "/search", access: "authenticated" },
  { prefix: "/documents", access: "authenticated" },
  { prefix: "/documents/upload", access: "staff" },
  { prefix: "/documents/ocr-review", access: "staff" },
  { prefix: "/archive", access: "authenticated" },
  { prefix: "/admin", access: "admin" },
  { prefix: "/admin/categories", access: "admin" },
  { prefix: "/admin/users", access: "admin" },
  { prefix: "/admin/audit-logs", access: "admin_or_auditor" },
  { prefix: "/forbidden", access: "authenticated" },
]

export const DEFAULT_ACCESS: AccessLevel = "authenticated"

function matches(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

export function findRouteRule(pathname: string): RouteRule | undefined {
  let best: RouteRule | undefined
  for (const rule of routeRules) {
    if (matches(pathname, rule.prefix) && (!best || rule.prefix.length > best.prefix.length)) {
      best = rule
    }
  }
  return best
}

export function getRequiredAccess(pathname: string): AccessLevel {
  return findRouteRule(pathname)?.access ?? DEFAULT_ACCESS
}

export type AccessDecision =
  | { kind: "allow" }
  | { kind: "redirect"; to: string; reason: "unauthenticated" | "forbidden" | "home" | "signed_in" }

/** Only allow same-origin relative paths as post-login targets. */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null
  return next
}

/**
 * Decide what to do with a request for `pathname` given the caller's role
 * (`null` = signed out). `search` is the original query string, kept on the
 * `next` param so users land back where they were after signing in.
 */
export function decideAccess(pathname: string, role: Role | null, search = ""): AccessDecision {
  if (pathname === "/") {
    return { kind: "redirect", to: role ? HOME_PATH : LOGIN_PATH, reason: "home" }
  }

  const rule = findRouteRule(pathname)
  const access = rule?.access ?? DEFAULT_ACCESS

  if (rule?.guestOnly && role) {
    return { kind: "redirect", to: HOME_PATH, reason: "signed_in" }
  }
  if (hasAccess(role, access)) return { kind: "allow" }

  if (!role) {
    const next = encodeURIComponent(`${pathname}${search}`)
    return { kind: "redirect", to: `${LOGIN_PATH}?next=${next}`, reason: "unauthenticated" }
  }
  return {
    kind: "redirect",
    to: `${FORBIDDEN_PATH}?from=${encodeURIComponent(pathname)}`,
    reason: "forbidden",
  }
}
