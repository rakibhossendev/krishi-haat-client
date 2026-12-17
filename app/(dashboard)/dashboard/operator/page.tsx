import type { Metadata } from "next"

import { DashboardOverview } from "@/components/dashboard/dashboard-overview"

export const metadata: Metadata = {
  title: "Operator Dashboard",
}

export default function OperatorDashboardPage() {
  return <DashboardOverview role="operator" />
}
