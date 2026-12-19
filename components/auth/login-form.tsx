"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert02Icon, LockIcon, SquareLock02Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getRequiredAccess, hasAccess, HOME_PATH, safeNextPath } from "@/lib/auth/access"
import { login, verifyTwoFactor } from "@/lib/services/auth"
import { formatDateTime } from "@/lib/format"
import type { Session, ThrottleState } from "@/lib/types/auth"

type Step =
  | { kind: "credentials" }
  | { kind: "otp"; challengeId: string; email: string; attemptsRemaining: number }

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, "0")}`
}

/** Lockout banner with a live countdown; calls `onExpire` when it elapses. */
function LockoutNotice({ lockedUntil, onExpire }: { lockedUntil: string; onExpire: () => void }) {
  const [now, setNow] = useState(() => Date.now())
  const remaining = new Date(lockedUntil).getTime() - now

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (remaining <= 0) onExpire()
  }, [remaining, onExpire])

  return (
    <div
      role="alert"
      data-testid="lockout-notice"
      className="flex gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
    >
      <HugeiconsIcon icon={SquareLock02Icon} className="mt-0.5 size-4 shrink-0" />
      <div>
        <p className="font-medium">Account temporarily locked</p>
        <p className="text-xs">
          Too many failed sign-in attempts. Try again in{" "}
          <span className="font-mono font-semibold">{formatCountdown(remaining)}</span> min.
        </p>
        <p className="text-xs opacity-80">Unlocks at {formatDateTime(lockedUntil)}.</p>
      </div>
    </div>
  )
}

export function LoginForm({ next }: { next?: string | null }) {
  const router = useRouter()
  const [step, setStep] = useState<Step>({ kind: "credentials" })
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [otp, setOtp] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [throttle, setThrottle] = useState<ThrottleState | null>(null)
  const [pending, setPending] = useState(false)

  const lockedUntil = throttle?.lockedUntil ?? null

  /** Role verification: only honour `next` if the user's role may open it. */
  function completeSignIn(session: Session) {
    const target = safeNextPath(next)
    const targetPath = target?.split(/[?#]/)[0]
    const destination =
      target && targetPath && hasAccess(session.user.role, getRequiredAccess(targetPath))
        ? target
        : HOME_PATH
    router.replace(destination)
    router.refresh()
  }

  async function submitCredentials(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    const result = await login({ identifier, password })
    switch (result.status) {
      case "success":
        completeSignIn(result.session)
        return
      case "two_factor_required":
        setPending(false)
        setThrottle(null)
        setStep({
          kind: "otp",
          challengeId: result.challengeId,
          email: result.user.email,
          attemptsRemaining: 3,
        })
        return
      case "invalid_credentials":
        setPending(false)
        setThrottle(result.throttle)
        setPassword("")
        setError("Invalid username/email or password.")
        return
      case "locked":
        setPending(false)
        setThrottle(result.throttle)
        setPassword("")
        setError(null)
        return
    }
  }

  async function submitOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step.kind !== "otp") return
    setPending(true)
    setError(null)
    const result = await verifyTwoFactor({ challengeId: step.challengeId, code: otp })
    if (result.status === "success") {
      completeSignIn(result.session)
      return
    }
    setPending(false)
    setOtp("")
    if (result.status === "invalid_code") {
      setStep({ ...step, attemptsRemaining: result.attemptsRemaining })
      setError("Invalid verification code.")
    } else {
      setStep({ kind: "credentials" })
      setPassword("")
      setError("Verification expired or too many invalid codes. Please sign in again.")
    }
  }

  if (step.kind === "otp") {
    return (
      <form onSubmit={submitOtp} className="space-y-4" aria-label="Two-factor verification">
        <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-3">
          <HugeiconsIcon icon={LockIcon} className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Two-factor authentication is enabled. Enter the 6-digit code from your authenticator
            app for <span className="font-medium text-foreground">{step.email}</span>.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="otp" className="text-sm">
            Verification code
          </Label>
          <Input
            id="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            placeholder="000000"
            className="text-center font-mono tracking-[0.5em]"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          />
          <p className="text-xs text-muted-foreground">
            {step.attemptsRemaining} attempt(s) remaining.
          </p>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setStep({ kind: "credentials" })
              setOtp("")
              setError(null)
            }}
          >
            Back
          </Button>
          <Button type="submit" className="flex-1" size="sm" disabled={pending || otp.length !== 6}>
            {pending ? "Verifying…" : "Verify"}
          </Button>
        </div>
      </form>
    )
  }

  const attemptsLeft = throttle ? throttle.maxAttempts - throttle.failedAttempts : null

  return (
    <form onSubmit={submitCredentials} className="space-y-4" aria-label="Sign in">
      {lockedUntil && (
        <LockoutNotice
          key={lockedUntil}
          lockedUntil={lockedUntil}
          onExpire={() => setThrottle(null)}
        />
      )}
      <div className="space-y-1.5">
        <Label htmlFor="identifier" className="text-sm">
          Username or email
        </Label>
        <Input
          id="identifier"
          autoComplete="username"
          value={identifier}
          disabled={!!lockedUntil}
          onChange={(e) => {
            setIdentifier(e.target.value)
            setThrottle(null)
            setError(null)
          }}
        />
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="text-sm">
            Password
          </Label>
          <Link href="/reset-password" className="text-xs underline underline-offset-4">
            Forgot password?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          disabled={!!lockedUntil}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error && !lockedUntil && (
        <div role="alert" className="space-y-1 text-sm text-destructive">
          <p>{error}</p>
          {attemptsLeft !== null && (
            <p className="flex items-center gap-1 text-xs">
              <HugeiconsIcon icon={Alert02Icon} className="size-3.5" />
              {attemptsLeft} attempt(s) left before the account is locked.
            </p>
          )}
        </div>
      )}
      <Button
        type="submit"
        className="w-full"
        size="sm"
        disabled={pending || !!lockedUntil || !identifier || !password}
      >
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  )
}
