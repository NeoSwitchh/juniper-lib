"use client"

import { useTheme } from "next-themes"
import { HugeiconsIcon } from "@hugeicons/react"
import { MoonIcon, Sun03Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  // `resolvedTheme` is undefined during SSR and known only after mount, so the
  // icon is picked with the `dark:` variant (driven by the `.dark` class that
  // next-themes sets before hydration) instead of branching on it in render —
  // otherwise server and client render different SVGs (hydration mismatch).
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-7 w-7 p-0"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <HugeiconsIcon icon={MoonIcon} className="h-4 w-4 dark:hidden" />
      <HugeiconsIcon icon={Sun03Icon} className="hidden h-4 w-4 dark:block" />
    </Button>
  )
}
