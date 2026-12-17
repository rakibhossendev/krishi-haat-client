
"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { useSignOut } from "@/hooks/use-sign-out"
import { authClient } from "@/lib/auth-client"
import { ROLE_LABELS } from "@/lib/constants"
import type { Role } from "@/types/auth"

import { DashboardOverview } from "./dashboard-overview"
import { DashboardSidebar } from "./side-bar"
import { DashboardHeader } from "./dashboard-header"


type RoleDashboardProps = {
  role: Role
}

export function RoleDashboard({ role }: RoleDashboardProps) {
  const router = useRouter()
  const pathname = usePathname()

  const { data, isPending } = authClient.useSession()

  const user = data?.user
  const userId = user?.id
  const userRole = user?.role ?? "user"

  useEffect(() => {
    if (isPending) return

    if (!userId) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`)
      return
    }

    if (userRole !== role) {
      router.replace(`/dashboard/${userRole}`)
    }
  }, [isPending, userId, userRole, role, pathname, router])

  if (isPending || !userId || userRole !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar role={role} />

      <main className="min-w-0 flex-1">
        <DashboardHeader role={role} />
        
        <div className="p-4 sm:p-6 lg:p-8">
          <DashboardOverview />
        </div>
      </main>
    </div>
  )
}
