"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sprout } from "lucide-react"
import { cn } from "@/lib/utils"
import { getDashboardMenu, ROLE_LABELS } from "@/lib/constants"
import type { Role } from "@/types/auth"

type SidebarProps = {
  role: Role
}

export function DashboardSidebar({ role }: SidebarProps) {
  const pathname = usePathname()
  const menu = getDashboardMenu(role)

  return (
    <aside className="sticky top-0 flex h-dvh w-64 shrink-0 flex-col border-r bg-card">
      {/* Sidebar Header */}
      <div className="flex h-16 shrink-0 items-center gap-2 border-b px-6">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Link href={"/"}>
            <Sprout className="size-5" />
          </Link>
        </div>

        <div>
          <h2 className="font-serif text-lg font-bold">KrishiHaat</h2>
          <p className="text-xs text-muted-foreground">
            {ROLE_LABELS[role]} Panel
          </p>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Workspace
        </p>

        <nav className="space-y-1">
          {menu.map((item) => {
            const Icon = item.icon

            // The index item (/dashboard/{role}) highlights only on an exact
            // match so nested pages light up just their own menu entry.
            const isIndexItem = item.href === `/dashboard/${role}`
            const isActive = isIndexItem
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`)

            return (
              <Link
                key={item.href}
                href={item.href}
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

      {/* Sidebar Footer */}
      <div className="shrink-0 border-t p-4">
        <p className="px-3 text-xs text-muted-foreground">
          KrishiHaat Dashboard
        </p>
      </div>
    </aside>
  )
}
