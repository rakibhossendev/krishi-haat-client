"use client"

import {
  Bell,
  ChevronDown,
  Loader2,
  LogOut,
  Menu,
  UserRound,
} from "lucide-react"
import { usePathname, useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { authClient } from "@/lib/auth-client"
import { ROLE_LABELS } from "@/lib/constants"
import { useSignOut } from "@/hooks/use-sign-out"
import type { Role } from "@/types/auth"

type DashboardHeaderProps = {
  role: Role
  onOpenMobileMenu?: () => void
}

export function DashboardHeader({
  role,
  onOpenMobileMenu,
}: DashboardHeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { data } = authClient.useSession()
  const { signOut, isSigningOut } = useSignOut()

  const user = data?.user

  const pageName = pathname.split("/").filter(Boolean).at(-1) ?? "dashboard"

  const title = pageName
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())

  const initials =
    user?.name
      ?.split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "U"

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      {/* Page Information */}
      <div className="flex min-w-0 items-center gap-3">
        {onOpenMobileMenu ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden"
          >
            <Menu className="size-5" />
          </Button>
        ) : null}

        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold sm:text-base">
            {title === "Dashboard" ? "Overview" : title}
          </h1>

          <p className="hidden text-xs text-muted-foreground sm:block">
            {ROLE_LABELS[role]} Workspace
          </p>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Notifications"
          type="button"
        >
          <Bell className="size-5" />

          <span className="absolute top-2 right-2 size-2 rounded-full bg-primary ring-2 ring-background" />
        </Button>

        <div className="mx-1 h-8 w-px bg-border" />

        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-10 items-center gap-2 rounded-md px-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {user?.image ? (
                // Profile image is hosted on ImageBB or OAuth provider
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name ?? "User"}
                  className="size-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-sm font-medium">
                {user?.name ?? "User"}
              </p>

              <p className="text-xs text-muted-foreground">
                {ROLE_LABELS[role]}
              </p>
            </div>

            <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            {/* User Information */}
            <div className="px-2 py-1.5">
              <p className="truncate text-sm font-medium">
                {user?.name ?? "User"}
              </p>

              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>

            <DropdownMenuSeparator />

            {/* Profile */}
            <DropdownMenuItem
              onClick={() => {
                router.push("/dashboard/profile")
              }}
            >
              <UserRound className="mr-2 size-4" />
              Profile
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            {/* Logout */}
            <DropdownMenuItem
              variant="destructive"
              disabled={isSigningOut}
              onClick={() => {
                void signOut()
              }}
            >
              {isSigningOut ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <LogOut className="mr-2 size-4" />
              )}
              {isSigningOut ? "Signing out…" : "Log out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
