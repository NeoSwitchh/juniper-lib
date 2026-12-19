/**
 * Auth service (mocked). Simulates JWT session creation, 2FA OTP challenge,
 * failed-attempt throttling and password reset. Replace the bodies with real
 * API calls later; keep the signatures.
 *
 * The session is persisted in a cookie (see lib/auth/session.ts) so the
 * route guard in `proxy.ts` can enforce access levels on the server.
 */
import {
  initialThrottleState,
  LOCKOUT_MINUTES,
  MOCK_OTP_CODE,
  MOCK_PASSWORD,
  resetTokens,
  users,
} from "@/lib/data/users"
import { hasAccess as checkAccess } from "@/lib/auth/access"
import {
  clearSessionCookie,
  decodeAccessToken,
  readClientCookie,
  SESSION_COOKIE,
  writeSessionCookie,
} from "@/lib/auth/session"
import { delay, fail, ok } from "@/lib/services/mock"
import type {
  AccessLevel,
  JwtClaims,
  LoginCredentials,
  LoginResponse,
  PasswordResetRequest,
  PasswordStrengthResult,
  ResetTokenVerification,
  Role,
  Session,
  ThrottleState,
  TwoFactorRequest,
  TwoFactorResponse,
  User,
} from "@/lib/types/auth"
import type { ServiceResult } from "@/lib/types/common"

const SESSION_TTL_SECONDS = 60 * 60

const throttles = new Map<string, ThrottleState>()
const challenges = new Map<string, { userId: string; attemptsRemaining: number }>()
/** Reset tokens are single-use. */
const consumedResetTokens = new Set<string>()

/** Mocked "currently signed-in" session (in-memory cache of the cookie). */
let currentSession: Session | null = null

function base64Url(value: string): string {
  return btoa(value).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_")
}

function createSession(user: User): Session {
  const iat = Math.floor(Date.now() / 1000)
  const claims: JwtClaims = { sub: user.id, role: user.role, iat, exp: iat + SESSION_TTL_SECONDS }
  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }))
  const payload = base64Url(JSON.stringify(claims))
  const session: Session = {
    user,
    accessToken: `${header}.${payload}.mock-signature`,
    refreshToken: `mock-refresh-${user.id}-${iat}`,
    claims,
    expiresAt: new Date(claims.exp * 1000).toISOString(),
  }
  currentSession = session
  writeSessionCookie(session.accessToken, SESSION_TTL_SECONDS)
  return session
}

function invalidateSessions(): number {
  const hadSession = getSession() !== null
  currentSession = null
  clearSessionCookie()
  return hadSession ? 1 : 0
}

function getThrottle(identifier: string): ThrottleState {
  const throttle = throttles.get(identifier.toLowerCase())
  if (!throttle) return { ...initialThrottleState }
  // Lockout elapsed: start a fresh window.
  if (throttle.lockedUntil && new Date(throttle.lockedUntil) <= new Date()) {
    throttles.delete(identifier.toLowerCase())
    return { ...initialThrottleState }
  }
  return throttle
}

function isLocked(throttle: ThrottleState): boolean {
  return throttle.lockedUntil !== null && new Date(throttle.lockedUntil) > new Date()
}

function findUser(identifier: string): User | undefined {
  const id = identifier.trim().toLowerCase()
  return users.find((u) => u.username === id || u.email.toLowerCase() === id)
}

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  await delay()
  const key = credentials.identifier.trim().toLowerCase()
  const throttle = getThrottle(key)
  if (isLocked(throttle)) return { status: "locked", throttle }

  const user = findUser(key)
  if (!user || !user.active || credentials.password !== MOCK_PASSWORD) {
    const failedAttempts = throttle.failedAttempts + 1
    const locked = failedAttempts >= throttle.maxAttempts
    const next: ThrottleState = {
      ...throttle,
      failedAttempts,
      lockedUntil: locked
        ? new Date(Date.now() + LOCKOUT_MINUTES * 60_000).toISOString()
        : null,
    }
    throttles.set(key, next)
    return locked ? { status: "locked", throttle: next } : { status: "invalid_credentials", throttle: next }
  }

  throttles.delete(key)
  if (user.twoFactorEnabled) {
    const challengeId = `chl-${user.id}-${Date.now()}`
    challenges.set(challengeId, { userId: user.id, attemptsRemaining: 3 })
    return { status: "two_factor_required", challengeId, user: { email: user.email } }
  }

  return { status: "success", session: createSession(user) }
}

export async function verifyTwoFactor(request: TwoFactorRequest): Promise<TwoFactorResponse> {
  await delay()
  const challenge = challenges.get(request.challengeId)
  if (!challenge) return { status: "expired" }
  if (request.code !== MOCK_OTP_CODE) {
    challenge.attemptsRemaining -= 1
    if (challenge.attemptsRemaining <= 0) {
      challenges.delete(request.challengeId)
      return { status: "expired" }
    }
    return { status: "invalid_code", attemptsRemaining: challenge.attemptsRemaining }
  }
  challenges.delete(request.challengeId)
  const user = users.find((u) => u.id === challenge.userId)
  if (!user) return { status: "expired" }
  return { status: "success", session: createSession(user) }
}

export async function logout(): Promise<void> {
  await delay(50)
  invalidateSessions()
}

/**
 * Current session. On the client this is restored from the session cookie,
 * so it survives full page reloads. Returns null when signed out/expired.
 */
export function getSession(): Session | null {
  const token = readClientCookie(SESSION_COOKIE)
  if (currentSession && token === currentSession.accessToken) {
    return decodeAccessToken(token) ? currentSession : null
  }
  const claims = decodeAccessToken(token)
  const user = claims && users.find((u) => u.id === claims.sub && u.active)
  if (!claims || !user || !token) {
    currentSession = null
    return null
  }
  currentSession = {
    user,
    accessToken: token,
    refreshToken: `mock-refresh-${user.id}-${claims.iat}`,
    claims,
    expiresAt: new Date(claims.exp * 1000).toISOString(),
  }
  return currentSession
}

export function getThrottleState(identifier: string): ThrottleState {
  return getThrottle(identifier)
}

/** Request a reset link. Always "succeeds" so account existence isn't leaked. */
export async function requestPasswordReset(email: string): Promise<ServiceResult<{ email: string }>> {
  await delay()
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return fail("invalid_email", "Enter a valid email address.")
  return ok({ email: email.trim() })
}

export async function verifyResetToken(token: string): Promise<ResetTokenVerification> {
  await delay()
  const entry = resetTokens[token.trim()]
  if (!entry || consumedResetTokens.has(token.trim())) return { status: "invalid" }
  return { status: entry.status, email: entry.email }
}

export async function resetPassword(request: PasswordResetRequest): Promise<ServiceResult<{ sessionsInvalidated: number }>> {
  await delay()
  const token = request.token.trim()
  const entry = resetTokens[token]
  if (!entry || consumedResetTokens.has(token)) return fail("invalid_token", "The reset link is invalid.")
  if (entry.status === "expired") return fail("expired_token", "The reset link has expired.")
  if (checkPasswordStrength(request.newPassword).score < 2) {
    return fail("weak_password", "Choose a stronger password.")
  }
  consumedResetTokens.add(token)
  // Session invalidation: every active session for the account is revoked.
  return ok({ sessionsInvalidated: invalidateSessions() })
}

const strengthLabels: PasswordStrengthResult["label"][] = ["Very weak", "Weak", "Fair", "Good", "Strong"]

/** Pure client-side password strength estimate (0–4). */
export function checkPasswordStrength(password: string): PasswordStrengthResult {
  const suggestions: string[] = []
  let score = 0
  if (password.length >= 8) score++
  else suggestions.push("Use at least 8 characters.")
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  else suggestions.push("Mix upper- and lower-case letters.")
  if (/\d/.test(password)) score++
  else suggestions.push("Add a number.")
  if (/[^A-Za-z0-9]/.test(password)) score++
  else suggestions.push("Add a symbol.")
  if (score === 4 && password.length < 12) {
    score = 3
    suggestions.push("Use 12 or more characters for a strong password.")
  }
  const s = score as PasswordStrengthResult["score"]
  return { score: s, label: strengthLabels[s], suggestions }
}

/** Whether a role satisfies a route's required access level. */
export function hasAccess(role: Role | null, level: AccessLevel): boolean {
  return checkAccess(role, level)
}
