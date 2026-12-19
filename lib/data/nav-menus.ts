import type { NavMenu } from "@/lib/types/nav"

export const navMenus: NavMenu[] = [
  { label: "Dashboard", href: "/dashboard", access: "authenticated" },
  { label: "Search", href: "/search", access: "authenticated" },
  { label: "Upload", href: "/documents/upload", access: "staff" },
  { label: "OCR Review", href: "/documents/ocr-review", access: "staff" },
  { label: "Archive", href: "/archive", access: "authenticated" },
  { label: "Categories", href: "/admin/categories", access: "admin" },
  { label: "Users", href: "/admin/users", access: "admin" },
  { label: "Audit Logs", href: "/admin/audit-logs", access: "admin_or_auditor" },
]

export const languageOptions = [
  { value: "en", label: "English" },
  { value: "id", label: "Bahasa Indonesia" },
]
