
"use client"

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const chartData = [
  { month: "Jan", revenue: 12000, orders: 120 },
  { month: "Feb", revenue: 18000, orders: 150 },
  { month: "Mar", revenue: 15000, orders: 135 },
  { month: "Apr", revenue: 25000, orders: 210 },
  { month: "May", revenue: 22000, orders: 190 },
  { month: "Jun", revenue: 32000, orders: 280 },
  { month: "Jul", revenue: 38000, orders: 320 },
]

export function OverviewChart() {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-6">
        <h3 className="font-semibold">Revenue Overview</h3>
        <p className="text-sm text-muted-foreground">
          Monthly revenue performance
        </p>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#247A45" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#247A45" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12 }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12 }}
            />

            <Tooltip />

            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#247A45"
              strokeWidth={2}
              fill="url(#revenueGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
