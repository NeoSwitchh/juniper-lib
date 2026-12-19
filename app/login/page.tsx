import { MainLayout } from "@/components/layout/main-layout"
import { LoginForm } from "@/components/auth/login-form"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MAX_LOGIN_ATTEMPTS, LOCKOUT_MINUTES, MOCK_OTP_CODE, MOCK_PASSWORD, users } from "@/lib/data/users"
import { humanize } from "@/lib/format"

const notices: Record<string, string> = {
  signed_out: "You have been signed out.",
  password_reset: "Your password was updated and all sessions were signed out. Please sign in again.",
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; notice?: string }>
}) {
  const { next, notice } = await searchParams
  const message = notice ? notices[notice] : undefined

  return (
    <MainLayout>
      <div className="mx-auto max-w-2xl py-8">
        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>
              Sign in with your firm account to access the document archive.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mx-auto max-w-sm space-y-4">
              {message && (
                <p role="status" className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
                  {message}
                </p>
              )}
              {next && !message && (
                <p role="status" className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
                  Please sign in to continue.
                </p>
              )}
              <LoginForm next={next ?? null} />
              <p className="text-center text-xs text-muted-foreground">
                Accounts lock for {LOCKOUT_MINUTES} minutes after {MAX_LOGIN_ATTEMPTS} failed
                attempts.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-4" size="sm">
          <CardHeader>
            <CardTitle className="text-sm">Demo accounts (mock)</CardTitle>
            <CardDescription>
              Password <code className="font-mono">{MOCK_PASSWORD}</code> · 2FA code{" "}
              <code className="font-mono">{MOCK_OTP_CODE}</code>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border text-sm">
              {users.map((user) => (
                <li key={user.id} className="flex items-center justify-between gap-2 py-1.5">
                  <span className="font-mono text-xs">{user.username}</span>
                  <span className="flex items-center gap-1">
                    <Badge variant="outline">{humanize(user.role)}</Badge>
                    {user.twoFactorEnabled && <Badge variant="secondary">2FA</Badge>}
                    {!user.active && <Badge variant="destructive">Inactive</Badge>}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
