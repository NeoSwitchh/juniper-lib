import type { ThrottleState, User } from "@/lib/types/auth"

export const users: User[] = [
  {
    id: "u-001",
    username: "admin",
    email: "admin@juniper.law",
    name: "Alya Pratama",
    role: "admin",
    twoFactorEnabled: true,
    active: true,
    lastLoginAt: "2026-12-18T09:12:00Z",
  },
  {
    id: "u-002",
    username: "jgirsang",
    email: "juniver@juniper.law",
    name: "Juniver Girsang",
    role: "legal_partner",
    twoFactorEnabled: true,
    active: true,
    lastLoginAt: "2026-12-18T07:45:00Z",
  },
  {
    id: "u-003",
    username: "rsiregar",
    email: "rina@juniper.law",
    name: "Rina Siregar",
    role: "associate",
    twoFactorEnabled: false,
    active: true,
    lastLoginAt: "2026-12-17T14:03:00Z",
  },
  {
    id: "u-004",
    username: "bwijaya",
    email: "budi@juniper.law",
    name: "Budi Wijaya",
    role: "reviewer",
    twoFactorEnabled: false,
    active: true,
    lastLoginAt: "2026-12-16T10:20:00Z",
  },
  {
    id: "u-005",
    username: "auditor",
    email: "audit@juniper.law",
    name: "Sari Lestari",
    role: "auditor",
    twoFactorEnabled: true,
    active: true,
    lastLoginAt: "2026-12-15T16:30:00Z",
  },
  {
    id: "u-006",
    username: "client.acme",
    email: "legal@acme.co.id",
    name: "PT Acme Indonesia",
    role: "read_only_client",
    twoFactorEnabled: false,
    active: false,
    lastLoginAt: null,
  },
]

/** Mock password accepted for every active user. */
export const MOCK_PASSWORD = "password123"

/** Mock OTP accepted for every 2FA challenge. */
export const MOCK_OTP_CODE = "123456"

export const MAX_LOGIN_ATTEMPTS = 5

export const LOCKOUT_MINUTES = 15

export const initialThrottleState: ThrottleState = {
  failedAttempts: 0,
  maxAttempts: MAX_LOGIN_ATTEMPTS,
  lockedUntil: null,
}

/** Mock password-reset tokens and their state. */
export const resetTokens: Record<
  string,
  { status: "valid" | "expired"; email: string }
> = {
  "valid-token": { status: "valid", email: "rina@juniper.law" },
  "expired-token": { status: "expired", email: "budi@juniper.law" },
}
