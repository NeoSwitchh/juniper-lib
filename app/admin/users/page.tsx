import type { Metadata } from "next"
import { UserManagement } from "@/components/admin/user-management"
import { RequireAccess } from "@/components/auth/require-access"
import { MainLayout } from "@/components/layout/main-layout"
import { PageHeader } from "@/components/layout/page-header"

export const metadata: Metadata = { title: "Users & Roles · Juniper Archive" }

export default function AdminUsersPage() {
  return (
    <MainLayout>
      <RequireAccess level="admin">
        <PageHeader
          title="User & Role Management"
          description="Manage accounts, assign RBAC roles and set per-category document permissions."
        />
        <UserManagement />
      </RequireAccess>
    </MainLayout>
  )
}
