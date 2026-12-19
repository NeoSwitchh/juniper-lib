"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert02Icon, CheckmarkCircle02Icon, Clock01Icon, Key01Icon } from "@hugeicons/core-free-icons"
import { PasswordStrengthMeter } from "@/components/auth/password-strength-meter"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  checkPasswordStrength,
  requestPasswordReset,
  resetPassword,
  verifyResetToken,
} from "@/lib/services/auth"
import { cn } from "@/lib/utils"

type Step =
  | { kind: "token" }
  | { kind: "invalid"; status: "invalid" | "expired" }
  | { kind: "new_password"; token: string; email?: string }
  | { kind: "done"; sessionsInvalidated: number }

const MIN_SCORE = 2

function StatusPanel({
  tone,
  icon,
  title,
  children,
}: {
  tone: "error" | "success"
  icon: typeof Alert02Icon
  title: string
  children: React.ReactNode
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex gap-3 rounded-lg border p-3 text-sm",
        tone === "error"
          ? "border-destructive/40 bg-destructive/10 text-destructive"
          : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      )}
    >
      <HugeiconsIcon icon={icon} className="mt-0.5 size-4 shrink-0" />
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        <div className="text-xs">{children}</div>
      </div>
    </div>
  )
}

function RequestLinkForm() {
  const [email, setEmail] = useState("")
  const [state, setState] = useState<{ sentTo?: string; error?: string; pending?: boolean }>({})

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setState({ pending: true })
    const result = await requestPasswordReset(email)
    setState(result.ok ? { sentTo: result.data.email } : { error: result.error.message })
  }

  return (
    <form onSubmit={submit} className="space-y-2" aria-label="Request reset link">
      <Label htmlFor="reset-email" className="text-sm">
        Don&apos;t have a token? Request a reset link
      </Label>
      <div className="flex gap-2">
        <Input
          id="reset-email"
          type="email"
          autoComplete="email"
          placeholder="you@juniper.law"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" variant="outline" size="sm" className="h-7" disabled={!email || state.pending}>
          Send link
        </Button>
      </div>
      {state.error && <p className="text-xs text-destructive">{state.error}</p>}
      {state.sentTo && (
        <p role="status" className="text-xs text-muted-foreground">
          If an account exists for {state.sentTo}, a reset link has been sent. It expires in 30
          minutes.
        </p>
      )}
    </form>
  )
}

export function ResetPasswordForm({ initialToken = "" }: { initialToken?: string }) {
  const router = useRouter()
  const [step, setStep] = useState<Step>({ kind: "token" })
  const [token, setToken] = useState(initialToken)
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submitToken(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    const result = await verifyResetToken(token)
    setPending(false)
    if (result.status === "valid") setStep({ kind: "new_password", token: token.trim(), email: result.email })
    else setStep({ kind: "invalid", status: result.status })
  }

  async function submitPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step.kind !== "new_password") return
    if (password !== confirm) {
      setError("Passwords do not match.")
      return
    }
    setPending(true)
    setError(null)
    const result = await resetPassword({ token: step.token, newPassword: password })
    setPending(false)
    if (result.ok) {
      setStep({ kind: "done", sessionsInvalidated: result.data.sessionsInvalidated })
      setPassword("")
      setConfirm("")
      // Session cookie was cleared — refresh so the guard/nav reflect it.
      router.refresh()
    } else if (result.error.code === "weak_password") {
      setError(result.error.message)
    } else {
      setStep({ kind: "invalid", status: result.error.code === "expired_token" ? "expired" : "invalid" })
    }
  }

  if (step.kind === "done") {
    return (
      <div className="space-y-4">
        <StatusPanel tone="success" icon={CheckmarkCircle02Icon} title="Password updated">
          Your password has been changed.{" "}
          {step.sessionsInvalidated > 0
            ? `${step.sessionsInvalidated} active session(s) were signed out.`
            : "All other sessions were signed out."}
        </StatusPanel>
        <Link
          href="/login?notice=password_reset"
          className={cn(buttonVariants({ size: "sm" }), "w-full")}
        >
          Back to sign in
        </Link>
      </div>
    )
  }

  if (step.kind === "new_password") {
    const strong = checkPasswordStrength(password).score >= MIN_SCORE
    const mismatch = confirm.length > 0 && password !== confirm
    return (
      <form onSubmit={submitPassword} className="space-y-4" aria-label="Set new password">
        <StatusPanel tone="success" icon={Key01Icon} title="Reset link verified">
          {step.email ? `Choose a new password for ${step.email}.` : "Choose a new password."}
        </StatusPanel>
        <div className="space-y-1.5">
          <Label htmlFor="new-password" className="text-sm">
            New password
          </Label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <PasswordStrengthMeter password={password} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirm-password" className="text-sm">
            Confirm new password
          </Label>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={mismatch || undefined}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {mismatch && <p className="text-xs text-destructive">Passwords do not match.</p>}
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Updating your password signs out every active session on all devices.
        </p>
        <Button
          type="submit"
          size="sm"
          className="w-full"
          disabled={pending || !strong || !confirm || mismatch}
        >
          {pending ? "Updating…" : "Update password"}
        </Button>
      </form>
    )
  }

  return (
    <div className="space-y-5">
      {step.kind === "invalid" &&
        (step.status === "expired" ? (
          <StatusPanel tone="error" icon={Clock01Icon} title="Reset link expired">
            This link is no longer valid. Request a new reset link below.
          </StatusPanel>
        ) : (
          <StatusPanel tone="error" icon={Alert02Icon} title="Invalid reset token">
            The token is not recognised or has already been used. Check the link from your email
            or request a new one.
          </StatusPanel>
        ))}

      <form onSubmit={submitToken} className="space-y-2" aria-label="Verify reset token">
        <Label htmlFor="token" className="text-sm">
          Reset token
        </Label>
        <div className="flex gap-2">
          <Input
            id="token"
            autoComplete="off"
            placeholder="Paste the token from your email"
            className="font-mono"
            value={token}
            onChange={(e) => {
              setToken(e.target.value)
              if (step.kind === "invalid") setStep({ kind: "token" })
            }}
          />
          <Button type="submit" size="sm" className="h-7" disabled={pending || !token.trim()}>
            {pending ? "Verifying…" : "Verify"}
          </Button>
        </div>
      </form>

      <Separator />
      <RequestLinkForm />
    </div>
  )
}
