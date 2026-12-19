"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { categories } from "@/lib/data/categories"

const emptyForm = {
  q: "",
  client: "",
  matter: "",
  category: "",
  from: "",
  to: "",
}

export function AdvancedSearchModal() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const update = (key: keyof typeof emptyForm) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  function search() {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(form)) {
      if (value.trim()) params.set(key, value.trim())
    }
    setOpen(false)
    router.push(`/search?${params.toString()}`)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        type="button"
        className={cn(
          buttonVariants({ variant: "link", size: "sm" }),
          "h-auto p-0 text-xs text-white underline"
        )}
      >
        Advanced Search
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Advanced Search</DialogTitle>
          <DialogDescription>
            Narrow results by client, matter, category and date.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 items-center gap-4">
            <Label htmlFor="adv-q">Keywords</Label>
            <Input
              id="adv-q"
              placeholder="Title or full-text keywords"
              value={form.q}
              onChange={(e) => update("q")(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 items-center gap-4">
            <Label htmlFor="adv-client">Client</Label>
            <Input
              id="adv-client"
              placeholder="e.g. PT Acme Indonesia"
              value={form.client}
              onChange={(e) => update("client")(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 items-center gap-4">
            <Label htmlFor="adv-matter">Matter / Case #</Label>
            <Input
              id="adv-matter"
              placeholder="e.g. LIT-2026-014"
              value={form.matter}
              onChange={(e) => update("matter")(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 items-center gap-4">
            <Label htmlFor="adv-category">Category</Label>
            <Select
              value={form.category || null}
              onValueChange={(value) => update("category")(String(value ?? ""))}
            >
              <SelectTrigger id="adv-category">
                <SelectValue placeholder="Any category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 items-center gap-4">
            <Label htmlFor="adv-from">Uploaded between</Label>
            <div className="flex gap-2">
              <Input
                id="adv-from"
                type="date"
                value={form.from}
                onChange={(e) => update("from")(e.target.value)}
              />
              <Input
                aria-label="Uploaded until"
                type="date"
                value={form.to}
                onChange={(e) => update("to")(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setForm(emptyForm)}
          >
            Reset
          </Button>
          <Button type="button" size="sm" onClick={search}>
            Search
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
