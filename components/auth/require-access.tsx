"use client"

import { useEffect, useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { LockIcon } from "@hugeicons/core-free-icons"
import { buttonVariants } from "@/components/ui/button"
import { hasAccess, HOME_PATH, LOGIN_PATH } from "@/lib/auth/access"
import { SESSION_CHANGE_EVENT } from "@/lib/auth/session"
import { getSession } from "@/lib/services/auth"
import type { AccessLevel, Session } from "@/lib/types/auth"

function subscribe(onChange: () => void): () => void {
  window.addEventListener(SESSION_CHANGE_EVENT, onChange)
  window.addEventListener("focus", onChange)
  return () => {
    window.removeEventListener(SESSION_CHANGE_EVENT, onChange)
    window.removeEventListener("focus", onChange)
  }
}

/** `undefined` = not resolved yet (server render / hydration). */
const getServerSnapshot = (): Session | null | undefined => undefined

/**
 * Client-side guard for a page's Required Access Level. `proxy.ts` already
 * enforces the same rules before render (lib/auth/access.ts); this is the
 * in-page second line of defence and gives children the signed-in session.
 *
 * - signed out on a protected page → `/login?next=<path>`
 * - signed in but role too low → access-denied panel (403)
 */
export function RequireAccess({
  level,
  children,
}: {
  level: AccessLevel
  children: React.ReactNode | ((session: Session) => React.ReactNode)
}) {
  const router = useRouter()
  const pathname = usePathname()
  const session = useSyncExternalStore(subscribe, getSession, getServerSnapshot)
  const role = session?.user.role ?? null
  const allowed = session !== undefined && hasAccess(role, level)
  const mustSignIn = session === null && level !== "public"

  useEffect(() => {
    if (mustSignIn) router.replace(`${LOGIN_PATH}?next=${encodeURIComponent(pathname)}`)
  }, [mustSignIn, pathname, router])

  if (allowed) {
    if (typeof children === "function") {
      return session ? <>{children(session)}</> : null
    }
    return <>{children}</>
  }

  if (session === undefined || mustSignIn) {
    return (
      <p role="status" className="py-24 text-center text-sm text-muted-foreground">
        Checking access…
      </p>
    )
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center">
      <HugeiconsIcon icon={LockIcon} className="size-8 text-muted-foreground" />
      <h1 className="text-lg font-semibold">Access denied</h1>
      <p className="text-sm text-muted-foreground">
        Your role does not have permission to view this page.
      </p>
      <Link href={HOME_PATH} className={buttonVariants({ variant: "outline", size: "sm" })}>
        Go to dashboard
      </Link>
    </div>
  )
}
