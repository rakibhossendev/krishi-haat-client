import type { Metadata } from "next"

import { RoleDashboard } from "@/components/dashboard/role-dashboard"

export const metadata: Metadata = {
  title: "Buyer Dashboard",
}

export default function UserDashboardPage() {
  return <RoleDashboard role="user" />
}
