"use client"

import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { ForbiddenView } from "@/components/auth/forbidden-view"
import { resolveRole } from "@/components/layout/UserMenu"
import { authClient } from "@/lib/auth-client"

import { DashboardHeader } from "./dashboard-header"
import { DashboardSidebar } from "./side-bar"

type DashboardShellProps = {
  children: ReactNode
}

const SHARED_DASHBOARD_ROUTES = new Set(["profile"])

/**
 * Shared shell for every route under /dashboard/* — session guard, sidebar and
 * header. The role comes from the session; the first URL segment after
 * /dashboard/ (e.g. "admin" in /dashboard/admin/users) must match it unless it
 * is a shared route like `/dashboard/profile`.
 */
export function DashboardShell({ children }: DashboardShellProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { data, isPending } = authClient.useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const userId = data?.user?.id
  const userRole = resolveRole(data?.user?.role)
  const routeSegment = pathname.split("/")[2] ?? ""
  const isAllowedRoute =
    SHARED_DASHBOARD_ROUTES.has(routeSegment) || routeSegment === userRole

  useEffect(() => {
    if (isPending) return

    if (!userId) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`)
    }
  }, [isPending, userId, pathname, router])

  if (isPending || !userId) {
    return (
      <div
        role="status"
        className="flex min-h-screen items-center justify-center"
      >
        <Loader2 aria-hidden className="size-6 animate-spin text-primary" />
        <span className="sr-only">Loading your dashboard…</span>
      </div>
    )
  }

  if (!isAllowedRoute) {
    return <ForbiddenView dashboardHref={`/dashboard/${userRole}`} />
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        role={userRole}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      <main className="min-w-0 flex-1">
        <DashboardHeader
          role={userRole}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  )
}
