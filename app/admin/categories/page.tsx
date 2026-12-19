import type { Metadata } from "next"
import { CategoryManager } from "@/components/admin/category-manager"
import { RequireAccess } from "@/components/auth/require-access"
import { MainLayout } from "@/components/layout/main-layout"
import { PageHeader } from "@/components/layout/page-header"

export const metadata: Metadata = { title: "Categories & Schemas · Juniper Archive" }

export default function AdminCategoriesPage() {
  return (
    <MainLayout>
      <RequireAccess level="admin">
        <PageHeader
          title="Category & Schema Management"
          description="Organise document classifications and define the metadata each document type requires."
        />
        <CategoryManager />
      </RequireAccess>
    </MainLayout>
  )
}
