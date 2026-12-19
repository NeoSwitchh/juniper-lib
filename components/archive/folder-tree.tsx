"use client"

import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  Folder01Icon,
  FolderOpenIcon,
} from "@hugeicons/core-free-icons"
import type { ArchiveFolderNode } from "@/lib/types/archive"
import { cn } from "@/lib/utils"

function TreeItem({
  node,
  depth,
  selectedId,
  expanded,
  onToggle,
  onSelect,
}: {
  node: ArchiveFolderNode
  depth: number
  selectedId: string | null
  expanded: Set<string>
  onToggle: (id: string) => void
  onSelect: (id: string) => void
}) {
  const open = expanded.has(node.id)
  const active = node.id === selectedId
  const hasChildren = node.children.length > 0

  return (
    <li role="treeitem" aria-expanded={hasChildren ? open : undefined} aria-selected={active}>
      <div
        className={cn(
          "flex items-center gap-1 rounded-md pr-2 text-sm",
          active ? "bg-primary/10 font-medium text-primary" : "hover:bg-muted"
        )}
        style={{ paddingLeft: `${depth * 14 + 4}px` }}
      >
        <button
          type="button"
          className={cn("grid size-5 place-items-center rounded", !hasChildren && "invisible")}
          onClick={() => onToggle(node.id)}
          aria-label={open ? `Collapse ${node.name}` : `Expand ${node.name}`}
        >
          <HugeiconsIcon icon={open ? ArrowDown01Icon : ArrowRight01Icon} className="size-3" />
        </button>
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-1.5 py-1.5 text-left"
          onClick={() => onSelect(node.id)}
        >
          <HugeiconsIcon
            icon={open || active ? FolderOpenIcon : Folder01Icon}
            className="size-4 shrink-0 text-amber-500"
          />
          <span className="min-w-0">
            <span className="block truncate" title={node.name}>{node.name}</span>
            {node.matterNumber && (
              <span className="block truncate text-[11px] font-normal text-muted-foreground">
                {node.matterNumber}
              </span>
            )}
          </span>
        </button>
      </div>
      {hasChildren && open && (
        <ul role="group">
          {node.children.map((child) => (
            <TreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              expanded={expanded}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

/** Folder hierarchy tree (practice area → matter/case files). */
export function FolderTree({
  nodes,
  selectedId,
  onSelect,
}: {
  nodes: ArchiveFolderNode[]
  selectedId: string | null
  onSelect: (id: string | null) => void
}) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(nodes.map((n) => n.id)))

  function toggle(id: string) {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <nav aria-label="Archive folders">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={cn(
          "mb-1 w-full rounded-md px-2 py-1.5 text-left text-sm",
          selectedId === null ? "bg-primary/10 font-medium text-primary" : "hover:bg-muted"
        )}
      >
        All files
      </button>
      <ul role="tree" className="space-y-0.5">
        {nodes.map((node) => (
          <TreeItem
            key={node.id}
            node={node}
            depth={0}
            selectedId={selectedId}
            expanded={expanded}
            onToggle={toggle}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </nav>
  )
}
