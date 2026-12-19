"use client"

import { OptionSelect } from "@/components/layout/option-select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { humanize } from "@/lib/format"
import { auditActions } from "@/lib/services/admin"
import type { AuditAction, AuditLogFilters } from "@/lib/types/admin"
import type { User } from "@/lib/types/auth"

const ALL = "all"

/** Filter bar for the audit log: date range, user, action, document id, IP. */
export function AuditLogFilterBar({
  filters,
  users,
  onChange,
}: {
  filters: AuditLogFilters
  users: User[]
  onChange: (filters: AuditLogFilters) => void
}) {
  const set = (patch: Partial<AuditLogFilters>) => onChange({ ...filters, ...patch })
  const active = Object.values(filters).some(Boolean)

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
      <div className="space-y-1">
        <Label htmlFor="audit-from">From</Label>
        <Input
          id="audit-from"
          type="date"
          value={filters.from ?? ""}
          onChange={(e) => set({ from: e.target.value || undefined })}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="audit-to">To</Label>
        <Input
          id="audit-to"
          type="date"
          value={filters.to ?? ""}
          onChange={(e) => set({ to: e.target.value || undefined })}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="audit-user">User</Label>
        <OptionSelect
          id="audit-user"
          value={filters.userId ?? ALL}
          onChange={(v) => set({ userId: v === ALL ? undefined : v })}
          options={[
            { value: ALL, label: "All users" },
            ...users.map((u) => ({ value: u.id, label: u.name })),
          ]}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="audit-action">Action</Label>
        <OptionSelect<AuditAction | typeof ALL>
          id="audit-action"
          value={filters.action ?? ALL}
          onChange={(v) => set({ action: v === ALL ? undefined : v })}
          options={[
            { value: ALL, label: "All actions" },
            ...auditActions.map((a) => ({ value: a, label: humanize(a) })),
          ]}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="audit-doc">Document ID</Label>
        <Input
          id="audit-doc"
          placeholder="doc-1001"
          value={filters.documentId ?? ""}
          onChange={(e) => set({ documentId: e.target.value || undefined })}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="audit-ip">IP address</Label>
        <div className="flex gap-2">
          <Input
            id="audit-ip"
            placeholder="10.0.4."
            value={filters.ipAddress ?? ""}
            onChange={(e) => set({ ipAddress: e.target.value || undefined })}
          />
          {active && (
            <Button variant="ghost" onClick={() => onChange({})}>
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
