"use client"

import { useMemo, useState } from "react"
import { OptionSelect } from "@/components/layout/option-select"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { humanize } from "@/lib/format"
import type { Category, Permission, PermissionRule, RoleDefinition } from "@/lib/types/admin"
import type { Role } from "@/lib/types/auth"

const PERMISSIONS: Permission[] = ["view", "download", "upload", "edit", "delete", "manage"]

/**
 * Document permission rule matrix: roles × permissions for one document
 * category. Admin rows are locked; every toggle is saved immediately.
 */
export function PermissionMatrix({
  rules,
  roles,
  categories,
  onToggle,
}: {
  rules: PermissionRule[]
  roles: RoleDefinition[]
  categories: Category[]
  onToggle: (role: Role, categoryId: string, permission: Permission, enabled: boolean) => void
}) {
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "")
  const granted = useMemo(() => {
    const map = new Map<Role, Set<Permission>>()
    for (const rule of rules) {
      if (rule.categoryId === categoryId) map.set(rule.role, new Set(rule.permissions))
    }
    return map
  }, [rules, categoryId])

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Document category</span>
        <OptionSelect
          aria-label="Document category"
          value={categoryId}
          onChange={setCategoryId}
          className="w-56"
          options={categories.map((c) => ({
            value: c.id,
            label: c.parentId ? `↳ ${c.name}` : c.name,
          }))}
        />
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Role</TableHead>
              {PERMISSIONS.map((p) => (
                <TableHead key={p} className="text-center">
                  {humanize(p)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.map((r) => {
              const perms = granted.get(r.role) ?? new Set<Permission>()
              const locked = r.role === "admin"
              return (
                <TableRow key={r.role}>
                  <TableCell>
                    <p className="font-medium">{r.label}</p>
                    {locked && <p className="text-[11px] text-muted-foreground">Locked</p>}
                  </TableCell>
                  {PERMISSIONS.map((p) => (
                    <TableCell key={p} className="text-center">
                      <Checkbox
                        checked={perms.has(p)}
                        disabled={locked}
                        aria-label={`${r.label}: ${p}`}
                        onCheckedChange={(c) => onToggle(r.role, categoryId, p, c === true)}
                        className="mx-auto"
                      />
                    </TableCell>
                  ))}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
