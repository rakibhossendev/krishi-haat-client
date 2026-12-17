import type { Metadata } from "next"

import { RoleDashboard } from "@/components/dashboard/role-dashboard"

export const metadata: Metadata = {
  title: "Operator Dashboard",
}

export default function OperatorDashboardPage() {
  return <RoleDashboard role="operator" />
}
