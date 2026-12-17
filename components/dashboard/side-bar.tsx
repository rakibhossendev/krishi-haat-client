"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sprout} from "lucide-react"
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
    <aside className="fixed inset-y-0 left-0 z-40 flex h-dvh w-64 shrink-0 flex-col border-r bg-card">
      {/* Sidebar Header */}
      <div className="flex h-16 shrink-0 items-center gap-2 border-b px-6">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Sprout className="size-5" />
        </div>

        <div>
          <h2 className="font-serif text-lg font-bold">
            KrishiHaat
          </h2>
          <p className="text-xs text-muted-foreground">
            {ROLE_LABELS[ role ]} Panel
          </p>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Workspace
        </p>

        <nav className="space-y-1">
          {menu.map((item) => {
            const Icon = item.icon

            const isActive =
              item.href === "/dashboard"
                ? pathname === item.href ||
                pathname === `/dashboard/${role}`
                : pathname === item.href ||
                pathname.startsWith(`${item.href}/`)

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
