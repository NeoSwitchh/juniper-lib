"use client"

import { useEffect, useMemo, useState } from "react"
import { useCurrentSession } from "@/components/auth/require-access"
import { CategoryEditor } from "@/components/admin/category-editor"
import { CategoryTree } from "@/components/admin/category-tree"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  categoryUsage,
  deleteCategory,
  getCategories,
  saveCategory,
} from "@/lib/services/admin"
import { buildTree } from "@/lib/tree"
import type { Category } from "@/lib/types/admin"

type Selection = { id: string; draft?: Category } | null

/** Category & schema management for `/admin/categories`. */
export function CategoryManager() {
  const session = useCurrentSession()
  const [categories, setCategories] = useState<Category[] | null>(null)
  const [selection, setSelection] = useState<Selection>(null)
  const [notice, setNotice] = useState<{ tone: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    getCategories().then((list) => {
      setCategories(list)
      setSelection(list[0] ? { id: list[0].id } : null)
    })
  }, [])

  const tree = useMemo(() => buildTree(categories ?? []), [categories])

  if (!categories || !session) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Loading categories…</p>
  }
  const actor = session.user

  const current = selection?.draft ?? categories.find((c) => c.id === selection?.id)
  const isNew = Boolean(selection?.draft)
  const parent = current?.parentId ? categories.find((c) => c.id === current.parentId) : undefined

  function startNew(parentId: string | null) {
    setNotice(null)
    const id = `cat-${Date.now()}`
    setSelection({
      id,
      draft: { id, name: "", parentId, description: "", fields: [] },
    })
  }

  async function handleSave(category: Category): Promise<string | null> {
    const result = await saveCategory(category, actor)
    if (!result.ok) return result.error.message
    setCategories(await getCategories())
    setSelection({ id: category.id })
    setNotice({ tone: "success", text: `Schema for “${category.name}” saved.` })
    return null
  }

  async function handleDelete() {
    if (!current) return
    const result = await deleteCategory(current.id, actor)
    if (!result.ok) {
      setNotice({ tone: "error", text: result.error.message })
      return
    }
    const list = await getCategories()
    setCategories(list)
    setSelection(list[0] ? { id: list[0].id } : null)
    setNotice({ tone: "success", text: `“${current.name}” deleted.` })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <Card size="sm" className="h-fit">
        <CardHeader>
          <CardTitle>Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoryTree
            nodes={tree}
            selectedId={selection?.id ?? null}
            onSelect={(id) => {
              setNotice(null)
              setSelection({ id })
            }}
            onAdd={startNew}
          />
        </CardContent>
      </Card>

      <div className="min-w-0 space-y-3">
        {notice && (
          <p
            role="status"
            className={
              notice.tone === "error"
                ? "rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
                : "rounded-md bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400"
            }
          >
            {notice.text}
          </p>
        )}
        {current ? (
          <CategoryEditor
            key={current.id}
            category={current}
            isNew={isNew}
            parentName={parent?.name}
            usage={isNew ? 0 : categoryUsage(current.id)}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        ) : (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Select a category to edit its schema.
          </p>
        )}
      </div>
    </div>
  )
}
