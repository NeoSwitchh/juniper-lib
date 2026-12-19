import type { Metadata } from "next"
import { AuditLogViewer } from "@/components/admin/audit-log-viewer"
import { RequireAccess } from "@/components/auth/require-access"
import { MainLayout } from "@/components/layout/main-layout"
import { PageHeader } from "@/components/layout/page-header"

export const metadata: Metadata = { title: "Audit Log · Juniper Archive" }

export default function AuditLogsPage() {
  return (
    <MainLayout>
      <RequireAccess level="admin_or_auditor">
        <PageHeader
          title="System Audit Log & Compliance"
          description="Every sign-in, view, download, upload and permission change, for compliance review."
        />
        <AuditLogViewer />
      </RequireAccess>
    </MainLayout>
  )
}
