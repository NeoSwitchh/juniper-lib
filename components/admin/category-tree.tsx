"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, Tag01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import type { CategoryNode } from "@/lib/types/admin"
import { cn } from "@/lib/utils"

function Node({
  node,
  depth,
  selectedId,
  onSelect,
  onAddChild,
}: {
  node: CategoryNode
  depth: number
  selectedId: string | null
  onSelect: (id: string) => void
  onAddChild: (parentId: string) => void
}) {
  const active = node.id === selectedId
  return (
    <li role="treeitem" aria-selected={active}>
      <div
        className={cn(
          "group flex items-center gap-1 rounded-md pr-1 text-sm",
          active ? "bg-primary/10 font-medium text-primary" : "hover:bg-muted"
        )}
        style={{ paddingLeft: `${depth * 16 + 6}px` }}
      >
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-1.5 py-1.5 text-left"
          onClick={() => onSelect(node.id)}
        >
          <HugeiconsIcon icon={Tag01Icon} className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{node.name}</span>
          <span className="ml-auto text-[11px] font-normal text-muted-foreground">
            {node.fields.length} field{node.fields.length === 1 ? "" : "s"}
          </span>
        </button>
        {depth === 0 && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Add sub-category to ${node.name}`}
            className="opacity-60 group-hover:opacity-100"
            onClick={() => onAddChild(node.id)}
          >
            <HugeiconsIcon icon={Add01Icon} />
          </Button>
        )}
      </div>
      {node.children.length > 0 && (
        <ul role="group">
          {node.children.map((child) => (
            <Node
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              onAddChild={onAddChild}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

/** Category tree manager (two levels: category → sub-category). */
export function CategoryTree({
  nodes,
  selectedId,
  onSelect,
  onAdd,
}: {
  nodes: CategoryNode[]
  selectedId: string | null
  onSelect: (id: string) => void
  onAdd: (parentId: string | null) => void
}) {
  return (
    <div className="space-y-2">
      <ul role="tree" aria-label="Document categories" className="space-y-0.5">
        {nodes.map((node) => (
          <Node
            key={node.id}
            node={node}
            depth={0}
            selectedId={selectedId}
            onSelect={onSelect}
            onAddChild={onAdd}
          />
        ))}
      </ul>
      <Button variant="outline" size="sm" className="w-full" onClick={() => onAdd(null)}>
        <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" />
        New category
      </Button>
    </div>
  )
}
