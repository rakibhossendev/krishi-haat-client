import { headers } from "next/headers"

import { ForbiddenView } from "@/components/auth/forbidden-view"
import { auth } from "@/lib/auth"

function resolveDashboardHref(rawRole: unknown): string {
  if (rawRole === "admin") return "/dashboard/admin"
  if (rawRole === "operator") return "/dashboard/operator"
  if (rawRole === "user") return "/dashboard/user"
  return "/login"
}

export default async function ForbiddenPage() {
  let dashboardHref = "/dashboard"

  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })
    if (session?.user) {
      dashboardHref = resolveDashboardHref(session.user.role)
    } else {
      dashboardHref = "/login"
    }
  } catch {
    dashboardHref = "/dashboard"
  }

  return <ForbiddenView dashboardHref={dashboardHref} />
}
