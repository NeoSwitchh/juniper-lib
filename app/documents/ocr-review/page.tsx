import type { Metadata } from "next"
import { RequireAccess } from "@/components/auth/require-access"
import { OcrReviewWorkspace } from "@/components/documents/ocr-review-workspace"
import { MainLayout } from "@/components/layout/main-layout"
import { PageHeader } from "@/components/layout/page-header"

export const metadata: Metadata = { title: "OCR Review · Juniper Archive" }

export default function OcrReviewPage() {
  return (
    <MainLayout>
      <RequireAccess level="staff">
        <PageHeader
          title="OCR Processing & Verification"
          description="Monitor OCR jobs, correct extracted text and entities, and approve documents before archiving."
        />
        <OcrReviewWorkspace />
      </RequireAccess>
    </MainLayout>
  )
}
