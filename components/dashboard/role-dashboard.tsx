"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2, LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useSignOut } from "@/hooks/use-sign-out"
import { authClient } from "@/lib/auth-client"
import { ROLE_LABELS } from "@/lib/constants"
import type { Role } from "@/types/auth"

type RoleDashboardProps = {
  role: Role
}

/**
 * Minimal placeholder for /dashboard/{user|operator|admin} until Phase 17
 * builds the real dashboards: guards the session (loading → redirect), sends
 * a visitor to /login with a redirect back, and renders "Welcome {role}".
 */
export function RoleDashboard({ role }: RoleDashboardProps) {
  const router = useRouter()
  const pathname = usePathname()
  const signOut = useSignOut()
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

  const isReady = !isPending && Boolean(userId) && userRole === role

  if (!isReady) {
    return (
      <div
        role="status"
        className="flex min-h-[60vh] items-center justify-center"
      >
        <Loader2 aria-hidden className="size-6 animate-spin text-primary" />
        <span className="sr-only">Loading your dashboard…</span>
      </div>
    )
  }

  return (
    <div className="section-container flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <p className="text-xs font-semibold tracking-widest text-primary uppercase">
        {ROLE_LABELS[role]} dashboard
      </p>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">
        Welcome {ROLE_LABELS[role]}
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        The full {ROLE_LABELS[role]} dashboard arrives in a later phase — this
        page confirms your session and role.
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          void signOut()
        }}
      >
        <LogOut aria-hidden />
        Log out
      </Button>
    </div>
  )
}
