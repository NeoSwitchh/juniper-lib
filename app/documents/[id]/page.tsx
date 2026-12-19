import type { Metadata } from "next"
import { RequireAccess } from "@/components/auth/require-access"
import { DocumentDetail } from "@/components/documents/document-detail"
import { MainLayout } from "@/components/layout/main-layout"

export const metadata: Metadata = { title: "Document · Juniper Archive" }

export default async function DocumentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { id } = await params
  const { q } = await searchParams
  return (
    <MainLayout>
      <RequireAccess level="authenticated">
        <DocumentDetail documentId={id} query={typeof q === "string" ? q : ""} />
      </RequireAccess>
    </MainLayout>
  )
}
