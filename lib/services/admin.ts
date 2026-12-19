/**
 * Admin service (mocked): users & roles (RBAC), permission matrix,
 * category/schema management and the immutable audit log. Mutations are kept
 * in memory for the browser session; swap the bodies for API calls later.
 */
import { auditLogs } from "@/lib/data/audit-logs"
import { categories, permissionRules, roleDefinitions } from "@/lib/data/categories"
import { documents } from "@/lib/data/documents"
import { users } from "@/lib/data/users"
import { delay, fail, ok, paginate } from "@/lib/services/mock"
import { buildTree } from "@/lib/tree"
import type {
  AuditAction,
  AuditLogEntry,
  AuditLogFilters,
  Category,
  CategoryNode,
  MetadataField,
  PermissionRule,
  RoleDefinition,
} from "@/lib/types/admin"
import type { User } from "@/lib/types/auth"
import type { Paginated, PageRequest, ServiceResult } from "@/lib/types/common"

/** Who performed an admin mutation (for the audit trail). */
export type Actor = Pick<User, "id" | "name">

// ── Users & roles ────────────────────────────────────────────────────────────

const userStore: User[] = users.map((u) => ({ ...u }))

export type UserInput = Pick<User, "username" | "email" | "name" | "role" | "twoFactorEnabled" | "active">

export async function listUsers(): Promise<User[]> {
  await delay()
  return userStore.map((u) => ({ ...u }))
}

/** Display name for a user id (falls back to the id itself). */
export function userNameById(userId: string): string {
  return userStore.find((u) => u.id === userId)?.name ?? userId
}

export async function getRoleDefinitions(): Promise<RoleDefinition[]> {
  await delay(100)
  return roleDefinitions
}

function validateUser(input: UserInput, ignoreId?: string): string | null {
  if (!input.name.trim()) return "Name is required."
  if (!/^[a-z0-9._-]{3,}$/i.test(input.username)) {
    return "Username needs 3+ letters, digits, dots, dashes or underscores."
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return "Enter a valid email address."
  const clash = userStore.find(
    (u) =>
      u.id !== ignoreId &&
      (u.username.toLowerCase() === input.username.toLowerCase() ||
        u.email.toLowerCase() === input.email.toLowerCase())
  )
  return clash ? "Username or email is already in use." : null
}

export async function createUser(input: UserInput, actor: Actor): Promise<ServiceResult<User>> {
  await delay()
  const error = validateUser(input)
  if (error) return fail("invalid_user", error)
  const user: User = {
    ...input,
    id: `u-${String(userStore.length + 1).padStart(3, "0")}-${Date.now() % 10000}`,
    lastLoginAt: null,
  }
  userStore.push(user)
  recordAuditEvent({ userId: actor.id, userName: actor.name, action: "update", documentId: null })
  return ok({ ...user })
}

export async function updateUser(
  id: string,
  input: UserInput,
  actor: Actor
): Promise<ServiceResult<User>> {
  await delay()
  const user = userStore.find((u) => u.id === id)
  if (!user) return fail("not_found", `User ${id} not found.`)
  const error = validateUser(input, id)
  if (error) return fail("invalid_user", error)
  if (user.id === actor.id && input.role !== "admin") {
    return fail("self_demotion", "You cannot remove your own admin role.")
  }
  const roleChanged = user.role !== input.role
  Object.assign(user, input)
  recordAuditEvent({
    userId: actor.id,
    userName: actor.name,
    action: roleChanged ? "permission_change" : "update",
    documentId: null,
  })
  return ok({ ...user })
}

export async function deleteUser(id: string, actor: Actor): Promise<ServiceResult<{ id: string }>> {
  await delay()
  const index = userStore.findIndex((u) => u.id === id)
  if (index === -1) return fail("not_found", `User ${id} not found.`)
  if (id === actor.id) return fail("self_delete", "You cannot delete your own account.")
  userStore.splice(index, 1)
  recordAuditEvent({ userId: actor.id, userName: actor.name, action: "delete", documentId: null })
  return ok({ id })
}

// ── Permission matrix ────────────────────────────────────────────────────────

const ruleStore: PermissionRule[] = permissionRules.map((r) => ({
  ...r,
  permissions: [...r.permissions],
}))

export async function getPermissionMatrix(): Promise<PermissionRule[]> {
  await delay()
  return ruleStore.map((r) => ({ ...r, permissions: [...r.permissions] }))
}

/** Upserts the rule for (role, category). Admin rules are locked. */
export async function savePermissionRule(
  rule: PermissionRule,
  actor: Actor
): Promise<ServiceResult<PermissionRule>> {
  await delay(150)
  if (rule.role === "admin") return fail("locked", "Admin permissions cannot be reduced.")
  const existing = ruleStore.find((r) => r.role === rule.role && r.categoryId === rule.categoryId)
  if (existing) existing.permissions = [...rule.permissions]
  else ruleStore.push({ ...rule, permissions: [...rule.permissions] })
  recordAuditEvent({
    userId: actor.id,
    userName: actor.name,
    action: "permission_change",
    documentId: null,
  })
  return ok(rule)
}

// ── Categories & schemas ─────────────────────────────────────────────────────

const categoryStore: Category[] = categories.map((c) => ({
  ...c,
  fields: c.fields.map((f) => ({ ...f })),
}))

function cloneCategory(c: Category): Category {
  return { ...c, fields: c.fields.map((f) => ({ ...f, options: f.options && [...f.options] })) }
}

export async function getCategories(): Promise<Category[]> {
  await delay(100)
  return categoryStore.map(cloneCategory)
}

export async function getCategoryTree(): Promise<CategoryNode[]> {
  await delay()
  return buildTree(categoryStore.map(cloneCategory))
}

/** Number of documents classified under a category (blocks deletion). */
export function categoryUsage(categoryId: string): number {
  return documents.filter((d) => d.categoryId === categoryId).length
}

function validateCategory(category: Category): string | null {
  if (!category.name.trim()) return "Category name is required."
  for (const field of category.fields) {
    if (!field.label.trim()) return "Every metadata field needs a label."
    if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(field.key)) {
      return `Field key "${field.key}" must be alphanumeric and start with a letter.`
    }
    if (field.type === "select" && (field.options ?? []).filter(Boolean).length === 0) {
      return `Select field "${field.label}" needs at least one option.`
    }
  }
  const keys = category.fields.map((f: MetadataField) => f.key)
  if (new Set(keys).size !== keys.length) return "Metadata field keys must be unique."
  return null
}

/** Creates (when `id` is new) or updates a category and its field schema. */
export async function saveCategory(category: Category, actor: Actor): Promise<ServiceResult<Category>> {
  await delay()
  const error = validateCategory(category)
  if (error) return fail("invalid_category", error)
  const existing = categoryStore.find((c) => c.id === category.id)
  if (existing) Object.assign(existing, cloneCategory(category))
  else categoryStore.push(cloneCategory(category))
  recordAuditEvent({ userId: actor.id, userName: actor.name, action: "update", documentId: null })
  return ok(cloneCategory(category))
}

export async function deleteCategory(id: string, actor: Actor): Promise<ServiceResult<{ id: string }>> {
  await delay()
  const index = categoryStore.findIndex((c) => c.id === id)
  if (index === -1) return fail("not_found", `Category ${id} not found.`)
  if (categoryStore.some((c) => c.parentId === id)) {
    return fail("has_children", "Delete or move its sub-categories first.")
  }
  const used = categoryUsage(id)
  if (used > 0) return fail("in_use", `${used} document(s) still use this category.`)
  categoryStore.splice(index, 1)
  recordAuditEvent({ userId: actor.id, userName: actor.name, action: "delete", documentId: null })
  return ok({ id })
}

// ── Audit log ────────────────────────────────────────────────────────────────

/** Append-only in-memory trail, seeded from mock data (newest first). */
const auditTrail: AuditLogEntry[] = [...auditLogs]

/** Appends an immutable audit entry (mocked; the API would do this server-side). */
export function recordAuditEvent(
  entry: Omit<AuditLogEntry, "id" | "timestamp" | "ipAddress">
): AuditLogEntry {
  const record: AuditLogEntry = Object.freeze({
    ...entry,
    id: `al-${String(auditTrail.length + 1).padStart(4, "0")}-${Date.now()}`,
    timestamp: new Date().toISOString(),
    ipAddress: "10.0.4.99",
  })
  auditTrail.unshift(record)
  return record
}

export const auditActions: AuditAction[] = [
  "login",
  "logout",
  "login_failed",
  "view",
  "download",
  "print",
  "upload",
  "update",
  "delete",
  "permission_change",
]

function matchesAudit(entry: AuditLogEntry, f: AuditLogFilters): boolean {
  if (f.userId && entry.userId !== f.userId) return false
  if (f.action && entry.action !== f.action) return false
  if (f.documentId && !(entry.documentId ?? "").toLowerCase().includes(f.documentId.toLowerCase())) {
    return false
  }
  if (f.ipAddress && !entry.ipAddress.startsWith(f.ipAddress)) return false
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

/** Every entry matching the filters (for CSV export). */
export async function exportAuditLogs(filters: AuditLogFilters = {}): Promise<string> {
  await delay()
  return auditLogsToCsv(auditTrail.filter((e) => matchesAudit(e, filters)))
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
