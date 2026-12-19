"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon, UserCircleIcon } from "@hugeicons/core-free-icons"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { useSession } from "@/hooks/use-session"
import { hasAccess } from "@/lib/auth/access"
import { navMenus, languageOptions } from "@/lib/data/nav-menus"
import { humanize } from "@/lib/format"
import { logout } from "@/lib/services/auth"

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const session = useSession()
  const role = session?.user.role ?? null
  const visibleMenus = navMenus.filter((menu) => hasAccess(role, menu.access))

  async function signOut() {
    await logout()
    router.replace("/login?notice=signed_out")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur">
      <div className="max-w-7xl mx-auto">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href={session ? "/dashboard" : "/login"} className="flex items-center gap-2 px-4 text-sm font-semibold">
              <span className="text-xl font-bold">Juniper Archive</span>
            </Link>

            <nav className="hidden md:block">
              <NavigationMenu>
                <NavigationMenuList>
                  {visibleMenus.map((menu) => (
                    <NavigationMenuItem key={menu.label}>
                      <NavigationMenuLink
                        href={menu.href}
                        active={false}
                        className={navigationMenuTriggerStyle()}
                      >
                        {menu.label}
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  ))}
                </NavigationMenuList>
              </NavigationMenu>
            </nav>
          </div>

          <div className="flex items-center gap-2 px-4">
            {session && (
              <Link
                href="/search"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-7 gap-1")}
              >
                <HugeiconsIcon icon={Search01Icon} className="h-3.5 w-3.5" />
                Search
              </Link>
            )}

            <Select defaultValue="en">
              <SelectTrigger className="h-7 w-16">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languageOptions.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {session ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Account menu"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-medium transition-all hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[size=sm]:h-7 data-[size=sm]:w-7 data-[size=sm]:p-0"
                >
                  <HugeiconsIcon icon={UserCircleIcon} className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>
                      <span className="block text-foreground">{session.user.name}</span>
                      <span className="block font-normal">{humanize(session.user.role)}</span>
                    </DropdownMenuLabel>
                    <DropdownMenuItem>Profile</DropdownMenuItem>
                    <DropdownMenuItem>Security &amp; 2FA</DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={signOut}>Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : pathname !== "/login" ? (
              <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-7")}>
                Sign in
              </Link>
            ) : null}

            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  )
}
