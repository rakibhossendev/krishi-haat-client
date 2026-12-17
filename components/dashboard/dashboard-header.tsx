
"use client"

import { Bell, ChevronDown, LogOut, UserRound } from "lucide-react"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { authClient } from "@/lib/auth-client"
import { ROLE_LABELS } from "@/lib/constants"
import { useSignOut } from "@/hooks/use-sign-out"
import type { Role } from "@/types/auth"

type DashboardHeaderProps = {
  role: Role
}

export function DashboardHeader({ role }: DashboardHeaderProps) {
  const pathname = usePathname()
  const { data } = authClient.useSession()
  const signOut = useSignOut()

  const user = data?.user

  const pageName =
    pathname.split("/").filter(Boolean).at(-1) ?? "dashboard"

  const title = pageName
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())

  const initials = user?.name
    ?.split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "U"

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      {/* Page Information */}
      <div>
        <h1 className="text-sm font-semibold sm:text-base">
          {title === "Dashboard" ? "Overview" : title}
        </h1>

        <p className="hidden text-xs text-muted-foreground sm:block">
          {ROLE_LABELS[role]} Workspace
        </p>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Notifications"
          type="button"
        >
          <Bell className="size-5" />

          <span className="absolute right-2 top-2 size-2 rounded-full bg-primary ring-2 ring-background" />
        </Button>

        <div className="mx-1 h-8 w-px bg-border" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex h-10 items-center gap-2 px-2"
            >
              <div className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {initials}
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
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="truncate">{user?.name}</p>
              <p className="truncate text-xs font-normal text-muted-foreground">
                {user?.email}
              </p>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onSelect={() => {
                window.location.href = `/dashboard/${role}/profile`
              }}
            >
              <UserRound className="mr-2 size-4" />
              Profile
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              variant="destructive"
              onSelect={() => {
                void signOut()
              }}
            >
              <LogOut className="mr-2 size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
