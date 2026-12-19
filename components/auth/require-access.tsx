"use client"

import { useEffect, useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { LockIcon } from "@hugeicons/core-free-icons"
import { buttonVariants } from "@/components/ui/button"
import { getSession, hasAccess } from "@/lib/services/auth"
import type { AccessLevel, Session } from "@/lib/types/auth"

/** The mocked session lives in memory; there is nothing to subscribe to. */
const subscribe = () => () => {}
/** `undefined` = not resolved yet (server render / hydration). */
const getServerSnapshot = (): Session | null | undefined => undefined

/**
 * Client-side route guard for the mocked auth service. Signed-out users are
 * redirected to /login (with a `next` param); signed-in users whose role does
 * not satisfy `level` see an access-denied notice.
 */
export function RequireAccess({
  level,
  children,
}: {
  level: AccessLevel
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const session = useSyncExternalStore(subscribe, getSession, getServerSnapshot)
  const role = session?.user.role ?? null
  const allowed = session !== undefined && hasAccess(role, level)
  const mustSignIn = session === null && level !== "public"

  useEffect(() => {
    if (mustSignIn) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
    }
  }, [mustSignIn, pathname, router])

  if (allowed) return <>{children}</>

  if (session === undefined || mustSignIn) {
    return (
      <p
        role="status"
        className="py-24 text-center text-sm text-muted-foreground"
      >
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
      <Link
        href="/search"
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        Go to search
      </Link>
    </div>
  )
}
