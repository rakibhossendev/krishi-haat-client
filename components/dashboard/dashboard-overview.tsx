
import {
  Users,
  ShoppingBag,
  Wallet,
  Package,
} from "lucide-react"

import { StatsCard } from "./stats-card"
import { OverviewChart } from "./charts/overview-chart"

export function DashboardOverview() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
         {`Here's what's happening with your marketplace.`}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value="৳2,45,000"
          change="+12.5%"
          icon={Wallet}
        />

        <StatsCard
          title="Total Orders"
          value="1,248"
          change="+8.2%"
          icon={ShoppingBag}
        />

        <StatsCard
          title="Total Users"
          value="3,840"
          change="+15.3%"
          icon={Users}
        />

        <StatsCard
          title="Active Products"
          value="856"
          change="-2.4%"
          positive={false}
          icon={Package}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-1">
        <OverviewChart />
      </div>
    </div>
  )
}
