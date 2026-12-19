import { MainLayout } from "@/components/layout/main-layout"
import { LoginForm } from "@/components/auth/login-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MOCK_PASSWORD } from "@/lib/data/users"

export default function LoginPage() {
  return (
    <MainLayout>
      <div className="mx-auto max-w-2xl py-8">
        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              Sign in with your firm account to access the document archive.
            </p>
            <LoginForm />
          </CardContent>
        </Card>

        <div className="mt-4 text-center text-xs text-muted-foreground">
          Demo accounts: admin (2FA, code 123456) or rsiregar — password:{" "}
          {MOCK_PASSWORD}
        </div>
      </div>
    </MainLayout>
  )
}
