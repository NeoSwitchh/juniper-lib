import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { SquareLock02Icon } from "@hugeicons/core-free-icons"
import { MainLayout } from "@/components/layout/main-layout"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getRequiredAccess, HOME_PATH, safeNextPath } from "@/lib/auth/access"
import { requireAccess } from "@/lib/auth/server"
import { humanize } from "@/lib/format"

const accessLabels = {
  public: "Public",
  authenticated: "Authenticated users",
  staff: "Staff / Admin",
  admin: "System Admin",
  admin_or_auditor: "Admin / Auditor",
} as const

/** Shown when a signed-in user's role doesn't meet a route's access level. */
export default async function ForbiddenPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>
}) {
  const session = await requireAccess("/forbidden")
  const from = safeNextPath((await searchParams).from)
  const required = from ? accessLabels[getRequiredAccess(from)] : null

  return (
    <MainLayout>
      <div className="mx-auto max-w-lg py-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HugeiconsIcon icon={SquareLock02Icon} className="size-4 text-destructive" />
              Access denied (403)
            </CardTitle>
            <CardDescription>You don&apos;t have permission to view this page.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {from && (
                <>
                  <dt className="text-muted-foreground">Page</dt>
                  <dd className="font-mono">{from}</dd>
                  <dt className="text-muted-foreground">Requires</dt>
                  <dd>{required}</dd>
                </>
              )}
              <dt className="text-muted-foreground">Your role</dt>
              <dd>{session ? humanize(session.user.role) : "—"}</dd>
            </dl>
            <p className="text-muted-foreground">
              Ask a System Admin if you need access.
            </p>
            <Link href={HOME_PATH} className={buttonVariants({ size: "sm" })}>
              Go to dashboard
            </Link>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
