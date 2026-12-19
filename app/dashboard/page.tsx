import type { Metadata } from "next"
import { RequireAccess } from "@/components/auth/require-access"
import { DashboardOverview } from "@/components/dashboard/dashboard-overview"
import { MainLayout } from "@/components/layout/main-layout"

export const metadata: Metadata = {
  title: "Dashboard · Juniper Archive",
}

/** /dashboard — Access: Authenticated Users. */
export default function DashboardPage() {
  return (
    <MainLayout>
      <RequireAccess level="authenticated">
        <DashboardOverview />
      </RequireAccess>
    </MainLayout>
  )
}
