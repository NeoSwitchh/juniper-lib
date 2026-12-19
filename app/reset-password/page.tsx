import Link from "next/link"
import { MainLayout } from "@/components/layout/main-layout"
import { ResetPasswordForm } from "@/components/auth/reset-password-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { resetTokens } from "@/lib/data/users"

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams

  return (
    <MainLayout>
      <div className="mx-auto max-w-2xl py-8">
        <Card>
          <CardHeader>
            <CardTitle>Reset password</CardTitle>
            <CardDescription>
              Verify the token from your reset email, then choose a new password.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ResetPasswordForm initialToken={token ?? ""} />
            <p className="text-center text-xs text-muted-foreground">
              Remembered it?{" "}
              <Link href="/login" className="underline underline-offset-4">
                Back to sign in
              </Link>
            </p>
          </CardContent>
        </Card>

        <div className="mt-4 text-center text-xs text-muted-foreground">
          Demo tokens (mock):{" "}
          {Object.entries(resetTokens).map(([value, entry], i) => (
            <span key={value}>
              {i > 0 && " · "}
              <Link href={`/reset-password?token=${value}`} className="font-mono underline">
                {value}
              </Link>{" "}
              ({entry.status})
            </span>
          ))}{" "}
          · anything else is invalid.
        </div>
      </div>
    </MainLayout>
  )
}
