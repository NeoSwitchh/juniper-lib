/**
 * Admin service (mocked): users & roles (RBAC), permission matrix,
 * category/schema management and the immutable audit log.
 */
import { auditLogs } from "@/lib/data/audit-logs"
import { categories, permissionRules, roleDefinitions } from "@/lib/data/categories"
import { users } from "@/lib/data/users"
import { delay, fail, ok, paginate } from "@/lib/services/mock"
import { buildTree } from "@/lib/tree"
import type {
  AuditLogEntry,
  AuditLogFilters,
  Category,
  CategoryNode,
  MetadataField,
  PermissionRule,
  RoleDefinition,
} from "@/lib/types/admin"
import type { Role, User } from "@/lib/types/auth"
import type { Paginated, PageRequest, ServiceResult } from "@/lib/types/common"

// ── Users & roles ────────────────────────────────────────────────────────────

export async function listUsers(): Promise<User[]> {
  await delay()
  return users
}

/** Display name for a user id (falls back to the id itself). */
export function userNameById(userId: string): string {
  return users.find((u) => u.id === userId)?.name ?? userId
}

export async function getRoleDefinitions(): Promise<RoleDefinition[]> {
  await delay(100)
  return roleDefinitions
}

export async function saveUser(user: User): Promise<ServiceResult<User>> {
  await delay()
  if (!user.email.includes("@")) return fail("invalid_email", "Enter a valid email address.")
  return ok(user)
}

export async function assignRole(userId: string, role: Role): Promise<ServiceResult<User>> {
  await delay()
  const user = users.find((u) => u.id === userId)
  return user ? ok({ ...user, role }) : fail("not_found", `User ${userId} not found.`)
}

export async function deleteUser(userId: string): Promise<ServiceResult<{ id: string }>> {
  await delay()
  return users.some((u) => u.id === userId)
    ? ok({ id: userId })
    : fail("not_found", `User ${userId} not found.`)
}

export async function getPermissionMatrix(): Promise<PermissionRule[]> {
  await delay()
  return permissionRules
}

export async function savePermissionRule(rule: PermissionRule): Promise<ServiceResult<PermissionRule>> {
  await delay()
  return ok(rule)
}

// ── Categories & schemas ─────────────────────────────────────────────────────

export async function getCategories(): Promise<Category[]> {
  await delay(100)
  return categories
}

export async function getCategoryTree(): Promise<CategoryNode[]> {
  await delay()
  return buildTree(categories)
}

export async function saveCategory(category: Category): Promise<ServiceResult<Category>> {
  await delay()
  if (!category.name.trim()) return fail("invalid_name", "Category name is required.")
  const keys = category.fields.map((f: MetadataField) => f.key)
  if (new Set(keys).size !== keys.length) {
    return fail("duplicate_field", "Metadata field keys must be unique.")
  }
  return ok(category)
}

// ── Audit log ────────────────────────────────────────────────────────────────

/** Append-only in-memory trail, seeded from mock data (newest first). */
const auditTrail: AuditLogEntry[] = [...auditLogs]

/** Appends an immutable audit entry (mocked; the API would do this server-side). */
export function recordAuditEvent(
  entry: Omit<AuditLogEntry, "id" | "timestamp" | "ipAddress">
): AuditLogEntry {
  const record: AuditLogEntry = {
    ...entry,
    id: `al-${String(auditTrail.length + 1).padStart(4, "0")}-${Date.now()}`,
    timestamp: new Date().toISOString(),
    ipAddress: "10.0.4.99",
  }
  auditTrail.unshift(record)
  return record
}

function matchesAudit(entry: AuditLogEntry, f: AuditLogFilters): boolean {
  if (f.userId && entry.userId !== f.userId) return false
  if (f.action && entry.action !== f.action) return false
  if (f.documentId && entry.documentId !== f.documentId) return false
  const day = entry.timestamp.slice(0, 10)
  if (f.from && day < f.from) return false
  if (f.to && day > f.to) return false
  return true
}

export async function getAuditLogs(
  filters: AuditLogFilters = {},
  request: PageRequest = {}
): Promise<Paginated<AuditLogEntry>> {
  await delay()
  return paginate(
    auditTrail.filter((e) => matchesAudit(e, filters)),
    request.page,
    request.pageSize ?? 20
  )
}

/** Serialises audit entries as CSV (client-side export). */
export function auditLogsToCsv(entries: AuditLogEntry[]): string {
  const header = ["Timestamp", "User", "Action", "Document ID", "IP Address"]
  const escape = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
  const rows = entries.map((e) =>
    [e.timestamp, e.userName, e.action, e.documentId ?? "", e.ipAddress].map(escape).join(",")
  )
  return [header.join(","), ...rows].join("\n")
}
