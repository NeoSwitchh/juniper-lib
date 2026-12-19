"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { UserInput } from "@/lib/services/admin"
import type { RoleDefinition } from "@/lib/types/admin"
import type { User } from "@/lib/types/auth"
import { cn } from "@/lib/utils"

const emptyUser: UserInput = {
  name: "",
  username: "",
  email: "",
  role: "associate",
  twoFactorEnabled: true,
  active: true,
}

/**
 * Role manager modal: create/edit a user and assign one of the RBAC roles.
 * Mount with a `key` so the form resets per user.
 */
export function UserFormDialog({
  open,
  user,
  roles,
  onClose,
  onSubmit,
}: {
  open: boolean
  user: User | null
  roles: RoleDefinition[]
  onClose: () => void
  onSubmit: (input: UserInput) => Promise<string | null>
}) {
  const [form, setForm] = useState<UserInput>(() =>
    user
      ? {
          name: user.name,
          username: user.username,
          email: user.email,
          role: user.role,
          twoFactorEnabled: user.twoFactorEnabled,
          active: user.active,
        }
      : emptyUser
  )
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const set = (patch: Partial<UserInput>) => setForm((f) => ({ ...f, ...patch }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const message = await onSubmit(form)
    setSaving(false)
    setError(message)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{user ? `Edit ${user.name}` : "New user"}</DialogTitle>
            <DialogDescription>Account details and role assignment.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="user-name">Full name</Label>
              <Input
                id="user-name"
                value={form.name}
                onChange={(e) => set({ name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="user-username">Username</Label>
              <Input
                id="user-username"
                value={form.username}
                onChange={(e) => set({ username: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="user-email">Email</Label>
              <Input
                id="user-email"
                type="email"
                value={form.email}
                onChange={(e) => set({ email: e.target.value })}
                required
              />
            </div>
          </div>

          <fieldset className="space-y-1.5">
            <legend className="mb-1 text-xs font-medium">Role</legend>
            <div className="grid gap-1.5 sm:grid-cols-2" role="radiogroup">
              {roles.map((r) => (
                <label
                  key={r.role}
                  className={cn(
                    "flex cursor-pointer gap-2 rounded-lg border p-2 text-xs transition-colors",
                    form.role === r.role
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50"
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r.role}
                    checked={form.role === r.role}
                    onChange={() => set({ role: r.role })}
                    className="mt-0.5 accent-primary"
                  />
                  <span>
                    <span className="block font-medium">{r.label}</span>
                    <span className="text-muted-foreground">{r.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-2">
              <Checkbox
                checked={form.twoFactorEnabled}
                onCheckedChange={(c) => set({ twoFactorEnabled: c === true })}
              />
              Require 2FA
            </label>
            <label className="flex items-center gap-2">
              <Checkbox checked={form.active} onCheckedChange={(c) => set({ active: c === true })} />
              Account active
            </label>
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : user ? "Save changes" : "Create user"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
