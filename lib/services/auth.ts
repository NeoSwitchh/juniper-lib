/**
 * Auth service (mocked). Simulates JWT session creation, 2FA OTP challenge,
 * failed-attempt throttling and password reset. Replace the bodies with real
 * API calls later; keep the signatures.
 */
import {
  initialThrottleState,
  LOCKOUT_MINUTES,
  MOCK_OTP_CODE,
  MOCK_PASSWORD,
  resetTokens,
  users,
} from "@/lib/data/users"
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

/** Mocked "currently signed-in" user. `null` means signed out. */
let currentSession: Session | null = null

function base64Url(value: string): string {
  return btoa(value).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_")
}

function createSession(user: User): Session {
  const iat = Math.floor(Date.now() / 1000)
  const claims: JwtClaims = { sub: user.id, role: user.role, iat, exp: iat + SESSION_TTL_SECONDS }
  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }))
  const payload = base64Url(JSON.stringify(claims))
  return {
    user,
    accessToken: `${header}.${payload}.mock-signature`,
    refreshToken: `mock-refresh-${user.id}-${iat}`,
    claims,
    expiresAt: new Date(claims.exp * 1000).toISOString(),
  }
}

function getThrottle(identifier: string): ThrottleState {
  return throttles.get(identifier.toLowerCase()) ?? { ...initialThrottleState }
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

  currentSession = createSession(user)
  return { status: "success", session: currentSession }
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
  currentSession = createSession(user)
  return { status: "success", session: currentSession }
}

export async function logout(): Promise<void> {
  await delay(50)
  currentSession = null
}

export function getSession(): Session | null {
  return currentSession
}

export function getThrottleState(identifier: string): ThrottleState {
  return getThrottle(identifier)
}

export async function verifyResetToken(token: string): Promise<ResetTokenVerification> {
  await delay()
  const entry = resetTokens[token]
  if (!entry) return { status: "invalid" }
  return { status: entry.status, email: entry.email }
}

export async function resetPassword(request: PasswordResetRequest): Promise<ServiceResult<{ sessionsInvalidated: number }>> {
  await delay()
  const entry = resetTokens[request.token]
  if (!entry) return fail("invalid_token", "The reset link is invalid.")
  if (entry.status === "expired") return fail("expired_token", "The reset link has expired.")
  if (checkPasswordStrength(request.newPassword).score < 2) {
    return fail("weak_password", "Choose a stronger password.")
  }
  // Session invalidation: sign everyone (the current mock session) out.
  currentSession = null
  return ok({ sessionsInvalidated: 1 })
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

const staffRoles: Role[] = ["admin", "legal_partner", "associate", "reviewer"]

/** Whether a role satisfies a route's required access level. */
export function hasAccess(role: Role | null, level: AccessLevel): boolean {
  switch (level) {
    case "public":
      return true
    case "authenticated":
      return role !== null
    case "staff":
      return role !== null && staffRoles.includes(role)
    case "admin":
      return role === "admin"
    case "admin_or_auditor":
      return role === "admin" || role === "auditor"
  }
}
