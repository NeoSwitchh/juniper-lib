"use client"

import { useEffect, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon, UserAdd01Icon } from "@hugeicons/core-free-icons"
import { useCurrentSession } from "@/components/auth/require-access"
import { PermissionMatrix } from "@/components/admin/permission-matrix"
import { UserFormDialog } from "@/components/admin/user-form-dialog"
import { UserTable } from "@/components/admin/user-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  createUser,
  deleteUser,
  getCategories,
  getPermissionMatrix,
  getRoleDefinitions,
  listUsers,
  savePermissionRule,
  updateUser,
  type UserInput,
} from "@/lib/services/admin"
import type { Category, Permission, PermissionRule, RoleDefinition } from "@/lib/types/admin"
import type { Role, User } from "@/lib/types/auth"

type Editing = { user: User | null } | null

/** User & role management (RBAC) for `/admin/users`. */
export function UserManagement() {
  const session = useCurrentSession()
  const [users, setUsers] = useState<User[] | null>(null)
  const [roles, setRoles] = useState<RoleDefinition[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [rules, setRules] = useState<PermissionRule[]>([])
  const [query, setQuery] = useState("")
  const [editing, setEditing] = useState<Editing>(null)
  const [deleting, setDeleting] = useState<User | null>(null)
  const [notice, setNotice] = useState<{ tone: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    Promise.all([listUsers(), getRoleDefinitions(), getCategories(), getPermissionMatrix()]).then(
      ([u, r, c, m]) => {
        setUsers(u)
        setRoles(r)
        setCategories(c)
        setRules(m)
      }
    )
  }, [])

  if (!users || !session) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Loading users…</p>
  }
  const actor = session.user

  const q = query.trim().toLowerCase()
  const filtered = q
    ? users.filter((u) =>
        [u.name, u.username, u.email, u.role].some((v) => v.toLowerCase().includes(q))
      )
    : users

  async function submitUser(input: UserInput): Promise<string | null> {
    const target = editing?.user
    const result = target
      ? await updateUser(target.id, input, actor)
      : await createUser(input, actor)
    if (!result.ok) return result.error.message
    setUsers(await listUsers())
    setNotice({ tone: "success", text: `${result.data.name} ${target ? "updated" : "created"}.` })
    setEditing(null)
    return null
  }

  async function confirmDelete() {
    if (!deleting) return
    const result = await deleteUser(deleting.id, actor)
    setNotice(
      result.ok
        ? { tone: "success", text: `${deleting.name} was deleted.` }
        : { tone: "error", text: result.error.message }
    )
    setDeleting(null)
    setUsers(await listUsers())
  }

  async function togglePermission(
    role: Role,
    categoryId: string,
    permission: Permission,
    enabled: boolean
  ) {
    const current = rules.find((r) => r.role === role && r.categoryId === categoryId)
    const permissions = new Set(current?.permissions ?? [])
    if (enabled) permissions.add(permission)
    else permissions.delete(permission)
    const rule: PermissionRule = { role, categoryId, permissions: [...permissions] }
    // Optimistic update, rolled back if the service rejects it.
    setRules((all) => [...all.filter((r) => r !== current), rule])
    const result = await savePermissionRule(rule, actor)
    if (!result.ok) {
      setNotice({ tone: "error", text: result.error.message })
      setRules(await getPermissionMatrix())
    }
  }

  return (
    <>
      {notice && (
        <p
          role="status"
          className={
            notice.tone === "error"
              ? "mb-4 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
              : "mb-4 rounded-md bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400"
          }
        >
          {notice.text}
        </p>
      )}
      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Users ({users.length})</TabsTrigger>
          <TabsTrigger value="permissions">Permission matrix</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card size="sm">
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative w-full sm:w-72">
                  <HugeiconsIcon
                    icon={Search01Icon}
                    className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search users…"
                    aria-label="Search users"
                    className="pl-7"
                  />
                </div>
                <Button onClick={() => setEditing({ user: null })}>
                  <HugeiconsIcon icon={UserAdd01Icon} data-icon="inline-start" />
                  New user
                </Button>
              </div>
              <UserTable
                users={filtered}
                roles={roles}
                currentUserId={actor.id}
                onEdit={(user) => setEditing({ user })}
                onDelete={setDeleting}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions">
          <Card size="sm">
            <CardContent>
              <PermissionMatrix
                rules={rules}
                roles={roles}
                categories={categories}
                onToggle={togglePermission}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {editing && (
        <UserFormDialog
          key={editing.user?.id ?? "new"}
          open
          user={editing.user}
          roles={roles}
          onClose={() => setEditing(null)}
          onSubmit={submitUser}
        />
      )}

      <Dialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {deleting?.name}?</DialogTitle>
            <DialogDescription>
              The account is removed and its sessions revoked. Audit history is kept.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete user
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
