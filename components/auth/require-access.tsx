"use client"

import { useEffect, useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { LockIcon } from "@hugeicons/core-free-icons"
import { buttonVariants } from "@/components/ui/button"
import { getSession, hasAccess } from "@/lib/services/auth"
import type { AccessLevel, Session } from "@/lib/types/auth"

const noopSubscribe = () => () => {}

/** `true` only after hydration, so server and first client render agree. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )
}

/** Current mocked session (null on the server and before hydration). */
export function useCurrentSession(): Session | null {
  return useSyncExternalStore(noopSubscribe, getSession, () => null)
}

const levelLabels: Record<AccessLevel, string> = {
  public: "everyone",
  authenticated: "signed-in users",
  staff: "staff (Admin, Legal Partner, Associate, Reviewer)",
  admin: "system administrators",
  admin_or_auditor: "administrators and auditors",
}

/**
 * Route-level access guard (mocked). Unauthenticated visitors are sent to
 * /login; signed-in users without the required level see a 403 panel.
 * `children` may be a render function receiving the active session.
 */
export function RequireAccess({
  level,
  children,
}: {
  level: AccessLevel
  children: React.ReactNode | ((session: Session) => React.ReactNode)
}) {
  const hydrated = useHydrated()
  const session = useCurrentSession()
  const router = useRouter()
  const pathname = usePathname()
  const needsLogin = hydrated && level !== "public" && !session

  useEffect(() => {
    if (needsLogin) router.replace(`/login?next=${encodeURIComponent(pathname)}`)
  }, [needsLogin, pathname, router])

  if (!hydrated || needsLogin) {
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        Checking access…
      </p>
    )
  }

  if (session && !hasAccess(session.user.role, level)) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-border bg-card py-12 text-center">
        <HugeiconsIcon icon={LockIcon} className="size-8 text-muted-foreground" />
        <h1 className="text-lg font-semibold">403 — Access denied</h1>
        <p className="px-6 text-sm text-muted-foreground">
          This page is restricted to {levelLabels[level]}. You are signed in as{" "}
          <span className="font-medium text-foreground">{session.user.name}</span>.
        </p>
        <Link href="/dashboard" className={buttonVariants({ variant: "outline", size: "sm" })}>
          Back to dashboard
        </Link>
      </div>
    )
  }

  if (typeof children === "function") {
    return session ? <>{children(session)}</> : null
  }
  return <>{children}</>
}
