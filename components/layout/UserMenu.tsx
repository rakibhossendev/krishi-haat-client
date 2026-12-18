"use client"

import Link from "next/link"
import { LayoutDashboard, LogOut } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSignOut } from "@/hooks/use-sign-out"
import { ROLE_LABELS } from "@/lib/constants"
import type { Role } from "@/types/auth"

type MenuUser = {
  name: string
  email: string
  role?: string
  image?: string | null
}

/** First letters of up to two name parts, uppercased (e.g. "Rakib Hossen" → "RH"). */
export function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  const letters = parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
  return letters.toUpperCase() || "?"
}

export function resolveRole(role: string | undefined): Role {
  return role === "operator" || role === "admin" ? role : "user"
}

/** Avatar + dropdown (name, role badge, dashboard link, logout) for the Navbar. */
export function UserMenu({ user }: { user: MenuUser }) {
  const { signOut, isSigningOut } = useSignOut()
  const role = resolveRole(user.role)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-semibold text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-primary/40"
      >
        {user.image ? (
          // Profile image is hosted on ImageBB or OAuth provider
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user.name}
            className="size-full object-cover"
          />
        ) : (
          userInitials(user.name)
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2.5 py-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            <span className="mt-1.5 inline-flex rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
              {ROLE_LABELS[role]}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          render={
            <Link
              href={`/dashboard/${role}`}
              aria-label={`Open ${ROLE_LABELS[role]} dashboard`}
            />
          }
        >
          <LayoutDashboard aria-hidden className="size-4" />
          Dashboard
        </DropdownMenuItem>

        <DropdownMenuItem
          disabled={isSigningOut}
          onClick={() => {
            void signOut()
          }}
          className="text-destructive focus:text-destructive"
        >
          <LogOut aria-hidden className="size-4" />
          {isSigningOut ? "Signing out…" : "Log out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
