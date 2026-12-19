import type { Metadata } from "next"
import { RequireAccess } from "@/components/auth/require-access"
import { BulkUploader } from "@/components/documents/bulk-uploader"
import { MainLayout } from "@/components/layout/main-layout"
import { PageHeader } from "@/components/layout/page-header"

export const metadata: Metadata = { title: "Bulk Upload · Juniper Archive" }

export default function DocumentUploadPage() {
  return (
    <MainLayout>
      <RequireAccess level="staff">
        <PageHeader
          title="Bulk Document Upload"
          description="Drop scans, tag the batch with client and matter details, and send them to OCR."
        />
        <BulkUploader />
      </RequireAccess>
    </MainLayout>
  )
}
