"use client"

import { useEffect } from "react"
import type { ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { resolveRole } from "@/components/layout/UserMenu"
import { authClient } from "@/lib/auth-client"

import { DashboardHeader } from "./dashboard-header"
import { DashboardSidebar } from "./side-bar"

type DashboardShellProps = {
  children: ReactNode
}

/**
 * Shared shell for every route under /dashboard/* — session guard, sidebar and
 * header. The role comes from the session; the first URL segment after
 * /dashboard/ (e.g. "admin" in /dashboard/admin/users) must match it,
 * otherwise the visitor is sent to their own dashboard.
 */
export function DashboardShell({ children }: DashboardShellProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { data, isPending } = authClient.useSession()

  const userId = data?.user?.id
  const userRole = resolveRole(data?.user?.role)
  const routeRole = pathname.split("/")[2]

  useEffect(() => {
    if (isPending) return

    if (!userId) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`)
      return
    }

    if (routeRole !== userRole) {
      router.replace(`/dashboard/${userRole}`)
    }
  }, [isPending, userId, userRole, routeRole, pathname, router])

  if (isPending || !userId || routeRole !== userRole) {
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

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar role={userRole} />

      <main className="min-w-0 flex-1">
        <DashboardHeader role={userRole} />

        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  )
}
