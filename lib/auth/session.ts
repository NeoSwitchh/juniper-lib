/**
 * Mock session token handling. The "JWT" is unsigned (signature is a fixed
 * placeholder) and stored in a non-httpOnly cookie so the client-side mock
 * auth service can set it and `proxy.ts` can read it. Swap for a real
 * httpOnly, server-verified session when the backend exists.
 */
import type { JwtClaims, Role } from "@/lib/types/auth"

export const SESSION_COOKIE = "juniper_session"

const ROLES: readonly Role[] = [
  "admin",
  "legal_partner",
  "associate",
  "reviewer",
  "auditor",
  "read_only_client",
]

function base64UrlDecode(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/")
  return atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "="))
}

/** Decodes the mock JWT. Returns null when malformed or expired. */
export function decodeAccessToken(token: string | null | undefined, now = Date.now()): JwtClaims | null {
  if (!token) return null
  const parts = token.split(".")
  if (parts.length !== 3) return null
  try {
    const claims = JSON.parse(base64UrlDecode(parts[1])) as Partial<JwtClaims>
    if (
      typeof claims.sub !== "string" ||
      typeof claims.exp !== "number" ||
      typeof claims.iat !== "number" ||
      !ROLES.includes(claims.role as Role)
    ) {
      return null
    }
    if (claims.exp * 1000 <= now) return null
    return claims as JwtClaims
  } catch {
    return null
  }
}

/** Reads a cookie from `document.cookie` (client only). */
export function readClientCookie(name: string): string | null {
  if (typeof document === "undefined") return null
  const prefix = `${name}=`
  const match = document.cookie.split("; ").find((c) => c.startsWith(prefix))
  return match ? decodeURIComponent(match.slice(prefix.length)) : null
}

/** Window event fired whenever the client session cookie changes. */
export const SESSION_CHANGE_EVENT = "juniper:session-change"

function notifySessionChange(): void {
  window.dispatchEvent(new Event(SESSION_CHANGE_EVENT))
}

export function writeSessionCookie(token: string, maxAgeSeconds: number): void {
  if (typeof document === "undefined") return
  document.cookie = `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax`
  notifySessionChange()
}

export function clearSessionCookie(): void {
  if (typeof document === "undefined") return
  document.cookie = `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`
  notifySessionChange()
}
