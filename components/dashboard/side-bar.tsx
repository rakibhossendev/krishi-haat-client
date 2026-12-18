"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sprout, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getDashboardMenu, ROLE_LABELS } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Role } from "@/types/auth"

type SidebarProps = {
  role: Role
  mobileOpen?: boolean
  onMobileClose?: () => void
}

function SidebarContent({
  role,
  onNavigate,
}: {
  role: Role
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const menu = getDashboardMenu(role)

  return (
    <>
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-6">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Sprout className="size-5" />
          </span>
          <div>
            <h2 className="font-serif text-lg leading-tight font-bold">
              KrishiHaat
            </h2>
            <p className="text-xs text-muted-foreground">
              {ROLE_LABELS[role]} Panel
            </p>
          </div>
        </Link>

        {onNavigate ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="lg:hidden"
          >
            <X className="size-5" />
          </Button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Workspace
        </p>

        <nav className="space-y-1">
          {menu.map((item) => {
            const Icon = item.icon
            const isIndexItem = item.href === `/dashboard/${role}`
            const isActive = isIndexItem
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`)

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-4" />
                {item.title}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="shrink-0 border-t p-4">
        <p className="px-3 text-xs text-muted-foreground">
          KrishiHaat Dashboard
        </p>
      </div>
    </>
  )
}

export function DashboardSidebar({
  role,
  mobileOpen = false,
  onMobileClose,
}: SidebarProps) {
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-card lg:flex">
        <SidebarContent role={role} />
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r bg-card shadow-xl">
            <SidebarContent role={role} onNavigate={onMobileClose} />
          </aside>
        </div>
      ) : null}
    </>
  )
}
