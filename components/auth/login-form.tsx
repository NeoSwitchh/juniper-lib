"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { login, verifyTwoFactor } from "@/lib/services/auth"
import { formatDateTime } from "@/lib/format"

type Step = { kind: "credentials" } | { kind: "otp"; challengeId: string; email: string }

export function LoginForm() {
  const router = useRouter()
  const [step, setStep] = useState<Step>({ kind: "credentials" })
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [otp, setOtp] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submitCredentials(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    const result = await login({ identifier, password })
    setPending(false)
    switch (result.status) {
      case "success":
        router.push("/dashboard")
        break
      case "two_factor_required":
        setStep({ kind: "otp", challengeId: result.challengeId, email: result.user.email })
        break
      case "invalid_credentials":
        setError(
          `Invalid username or password. ${result.throttle.maxAttempts - result.throttle.failedAttempts} attempt(s) left.`
        )
        break
      case "locked":
        setError(
          `Too many failed attempts. Try again after ${formatDateTime(result.throttle.lockedUntil ?? new Date().toISOString())}.`
        )
        break
    }
  }

  async function submitOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step.kind !== "otp") return
    setPending(true)
    setError(null)
    const result = await verifyTwoFactor({ challengeId: step.challengeId, code: otp })
    setPending(false)
    if (result.status === "success") router.push("/dashboard")
    else if (result.status === "invalid_code")
      setError(`Invalid code. ${result.attemptsRemaining} attempt(s) left.`)
    else {
      setStep({ kind: "credentials" })
      setOtp("")
      setError("Verification expired. Please sign in again.")
    }
  }

  if (step.kind === "otp") {
    return (
      <form onSubmit={submitOtp} className="mx-auto max-w-sm space-y-4">
        <p className="text-sm text-muted-foreground">
          Enter the 6-digit code from your authenticator app for {step.email}.
        </p>
        <div>
          <Label htmlFor="otp" className="text-sm">
            Verification code
          </Label>
          <Input
            id="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" size="sm" disabled={pending || otp.length !== 6}>
          Verify
        </Button>
      </form>
    )
  }

  return (
    <form onSubmit={submitCredentials} className="mx-auto max-w-sm space-y-4">
      <div>
        <Label htmlFor="identifier" className="text-sm">
          Username or email
        </Label>
        <Input
          id="identifier"
          autoComplete="username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="text-sm">
            Password
          </Label>
          <Link href="/reset-password" className="text-xs underline">
            Forgot password?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button
        type="submit"
        className="w-full"
        size="sm"
        disabled={pending || !identifier || !password}
      >
        Sign in
      </Button>
    </form>
  )
}
