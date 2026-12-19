import { HugeiconsIcon } from "@hugeicons/react"
import { Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDateTime } from "@/lib/format"
import type { RoleDefinition } from "@/lib/types/admin"
import type { User } from "@/lib/types/auth"

/** User table with edit (role manager) and delete actions. */
export function UserTable({
  users,
  roles,
  currentUserId,
  onEdit,
  onDelete,
}: {
  users: User[]
  roles: RoleDefinition[]
  currentUserId: string
  onEdit: (user: User) => void
  onDelete: (user: User) => void
}) {
  const roleLabel = (role: User["role"]) => roles.find((r) => r.role === role)?.label ?? role

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Username</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>2FA</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Last sign-in</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell>
              <p className="font-medium">
                {user.name}
                {user.id === currentUserId && (
                  <span className="ml-1 text-xs font-normal text-muted-foreground">(you)</span>
                )}
              </p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </TableCell>
            <TableCell>
              <code className="text-xs">{user.username}</code>
            </TableCell>
            <TableCell>
              <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                {roleLabel(user.role)}
              </Badge>
            </TableCell>
            <TableCell className="text-xs">{user.twoFactorEnabled ? "Enabled" : "Off"}</TableCell>
            <TableCell>
              {user.active ? (
                <Badge variant="outline">Active</Badge>
              ) : (
                <Badge variant="destructive">Disabled</Badge>
              )}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">
              {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Never"}
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Edit ${user.name}`}
                  onClick={() => onEdit(user)}
                >
                  <HugeiconsIcon icon={PencilEdit02Icon} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${user.name}`}
                  disabled={user.id === currentUserId}
                  onClick={() => onDelete(user)}
                >
                  <HugeiconsIcon icon={Delete02Icon} className="text-destructive" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
