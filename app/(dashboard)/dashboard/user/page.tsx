import type { Metadata } from "next"

import { DashboardOverview } from "@/components/dashboard/dashboard-overview"

export const metadata: Metadata = {
  title: "Buyer Dashboard",
}

export default function UserDashboardPage() {
  return <DashboardOverview role="user" />
}
