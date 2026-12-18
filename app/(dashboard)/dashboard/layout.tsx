import type { ReactNode } from "react"
import { headers } from "next/headers"
import { forbidden, redirect } from "next/navigation"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { auth } from "@/lib/auth"
import type { Role } from "@/types/auth"

type DashboardLayoutProps = {
  children: ReactNode
}

const SHARED_DASHBOARD_SEGMENTS = new Set(["profile"])

function resolveRole(rawRole: unknown): Role {
  if (rawRole === "admin" || rawRole === "operator") {
    return rawRole
  }
  return "user"
}

/**
 * Server-side session & role authorization for `/dashboard/*` before rendering
 * any dashboard page. Unauthenticated visitors redirect to `/login`;
 * authenticated visitors on another role's route trigger HTTP 403 `forbidden()`.
 */
export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const requestHeaders = await headers()
  const pathname = requestHeaders.get("x-krishihaat-pathname") ?? ""

  let session: Awaited<ReturnType<typeof auth.api.getSession>> = null
  try {
    session = await auth.api.getSession({ headers: requestHeaders })
  } catch {
    session = null
  }

  if (!session?.user) {
    const redirectTarget = pathname.startsWith("/dashboard")
      ? `/login?redirect=${encodeURIComponent(pathname)}`
      : "/login"
    redirect(redirectTarget)
  }

  const userRole = resolveRole(session.user.role)
  const routeSegment = pathname.split("/")[2] ?? ""

  if (
    routeSegment.length > 0 &&
    !SHARED_DASHBOARD_SEGMENTS.has(routeSegment) &&
    routeSegment !== userRole
  ) {
    forbidden()
  }

  return <DashboardShell>{children}</DashboardShell>
}
