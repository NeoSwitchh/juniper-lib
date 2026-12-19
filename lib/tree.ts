export type TreeNode<T> = T & { children: TreeNode<T>[] }

/** Builds a parent/child tree from a flat list keyed by `id` / `parentId`. */
export function buildTree<T extends { id: string; parentId: string | null }>(
  items: T[]
): TreeNode<T>[] {
  const nodes = new Map<string, TreeNode<T>>(
    items.map((item) => [item.id, { ...item, children: [] }])
  )
  const roots: TreeNode<T>[] = []
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined
    if (parent) parent.children.push(node)
    else roots.push(node)
  }
  return roots
}
