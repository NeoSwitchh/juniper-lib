import type { Role } from "@/lib/types/auth"
import type { ISODateString } from "@/lib/types/common"

export type MetadataFieldType = "text" | "number" | "date" | "select" | "boolean"

export interface MetadataField {
  id: string
  key: string
  label: string
  type: MetadataFieldType
  required: boolean
  options?: string[]
}

export interface Category {
  id: string
  name: string
  parentId: string | null
  description: string
  fields: MetadataField[]
}

export interface CategoryNode extends Category {
  children: CategoryNode[]
}

export interface RoleDefinition {
  role: Role
  label: string
  description: string
}

export type Permission = "view" | "download" | "upload" | "edit" | "delete" | "manage"

/** One row of the document permission rule matrix. */
export interface PermissionRule {
  role: Role
  categoryId: string
  permissions: Permission[]
}

export type AuditAction =
  | "login"
  | "logout"
  | "login_failed"
  | "view"
  | "download"
  | "print"
  | "upload"
  | "update"
  | "delete"
  | "permission_change"

export interface AuditLogEntry {
  id: string
  timestamp: ISODateString
  userId: string
  userName: string
  action: AuditAction
  documentId: string | null
  ipAddress: string
}

export interface AuditLogFilters {
  userId?: string
  action?: AuditAction
  documentId?: string
  /** Prefix match, e.g. "10.0.4." */
  ipAddress?: string
  from?: string
  to?: string
}
