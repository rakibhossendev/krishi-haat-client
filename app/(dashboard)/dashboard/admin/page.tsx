import type { Metadata } from "next"

import { RoleDashboard } from "@/components/dashboard/role-dashboard"

export const metadata: Metadata = {
  title: "Admin Dashboard",
}

export default function AdminDashboardPage() {
  return <RoleDashboard role="admin" />
}
