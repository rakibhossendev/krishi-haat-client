import type { ReactNode } from "react"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"

type DashboardLayoutProps = {
  children: ReactNode
}

/** Every route under /dashboard/* inherits the session guard + sidebar shell. */
export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return <DashboardShell>{children}</DashboardShell>
}
