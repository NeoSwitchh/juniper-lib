import type { Metadata } from "next"
import { ArchiveBrowser } from "@/components/archive/archive-browser"
import { RequireAccess } from "@/components/auth/require-access"
import { MainLayout } from "@/components/layout/main-layout"
import { PageHeader } from "@/components/layout/page-header"

export const metadata: Metadata = { title: "Archive · Juniper Archive" }

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { folder } = await searchParams
  return (
    <MainLayout>
      <RequireAccess level="authenticated">
        <PageHeader
          title="Archive Directory"
          description="Browse matter and case files, track physical boxes and apply bulk updates."
        />
        <ArchiveBrowser initialFolderId={typeof folder === "string" ? folder : null} />
      </RequireAccess>
    </MainLayout>
  )
}
