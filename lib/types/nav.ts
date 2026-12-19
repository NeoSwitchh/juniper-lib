import type { AccessLevel } from "@/lib/types/auth"

export interface NavMenu {
  label: string
  href: string
  /** Minimum access level required to see/visit the route. */
  access: AccessLevel
}
