import type { ISODateString } from "@/lib/types/common"

/** RBAC roles available in the system. */
export type Role =
  | "admin"
  | "legal_partner"
  | "associate"
  | "reviewer"
  | "auditor"
  | "read_only_client"

/** Required access level of a route (see the page table). */
export type AccessLevel =
  | "public"
  | "authenticated"
  | "staff"
  | "admin"
  | "admin_or_auditor"

export interface User {
  id: string
  username: string
  email: string
  name: string
  role: Role
  twoFactorEnabled: boolean
  active: boolean
  lastLoginAt: ISODateString | null
}

/** Decoded JWT claims (mocked). */
export interface JwtClaims {
  sub: string
  role: Role
  iat: number
  exp: number
}

export interface Session {
  user: User
  accessToken: string
  refreshToken: string
  claims: JwtClaims
  expiresAt: ISODateString
}

export interface LoginCredentials {
  identifier: string
  password: string
}

/** Failed-attempt throttling state for an identifier. */
export interface ThrottleState {
  failedAttempts: number
  maxAttempts: number
  lockedUntil: ISODateString | null
}

export type LoginResponse =
  | { status: "success"; session: Session }
  | { status: "two_factor_required"; challengeId: string; user: Pick<User, "email"> }
  | { status: "invalid_credentials"; throttle: ThrottleState }
  | { status: "locked"; throttle: ThrottleState }

export interface TwoFactorRequest {
  challengeId: string
  code: string
}

export type TwoFactorResponse =
  | { status: "success"; session: Session }
  | { status: "invalid_code"; attemptsRemaining: number }
  | { status: "expired" }

export type ResetTokenStatus = "valid" | "invalid" | "expired"

export interface ResetTokenVerification {
  status: ResetTokenStatus
  email?: string
}

export interface PasswordResetRequest {
  token: string
  newPassword: string
}

export type PasswordStrength = 0 | 1 | 2 | 3 | 4

export interface PasswordStrengthResult {
  score: PasswordStrength
  label: "Very weak" | "Weak" | "Fair" | "Good" | "Strong"
  suggestions: string[]
}
