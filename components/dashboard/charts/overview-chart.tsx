"use client"

import { BarChart3 } from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import type { MonthlyTrendPoint } from "@/types/dashboard"

export interface DonutSlice {
  name: string
  value: number
  color: string
}

export interface QuantityBarItem {
  label: string
  kg: number
  color: string
}

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 text-center">
      <BarChart3 aria-hidden className="size-8 text-muted-foreground/60" />
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
    </div>
  )
}

interface TrendAreaChartProps {
  title: string
  description: string
  amountLabel: string
  data: MonthlyTrendPoint[]
  emptyMessage: string
}

/** Monthly BDT revenue/earnings/spending + order count trend chart. */
export function TrendAreaChart({
  title,
  description,
  amountLabel,
  data,
  emptyMessage,
}: TrendAreaChartProps) {
  const hasData = data.some((point) => point.amount > 0 || point.orders > 0)

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-5">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {!hasData ? (
        <ChartEmptyState message={emptyMessage} />
      ) : (
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient
                  id="krishiTrendGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#1B4332" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#1B4332" stopOpacity={0} />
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
                tickFormatter={(value: number) => `৳${value}`}
              />
              <Tooltip
                formatter={(value, name) => {
                  const num = Number(value ?? 0)
                  if (name === "amount") return [formatBdt(num), amountLabel]
                  return [num, "Orders"]
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="amount"
                name={amountLabel}
                stroke="#1B4332"
                strokeWidth={2}
                fill="url(#krishiTrendGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

interface StatusDonutChartProps {
  title: string
  description: string
  data: DonutSlice[]
  emptyMessage: string
}

/** Donut chart for status/role breakdowns using real MongoDB counts. */
export function StatusDonutChart({
  title,
  description,
  data,
  emptyMessage,
}: StatusDonutChartProps) {
  const nonZero = data.filter((slice) => slice.value > 0)

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-5">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {nonZero.length === 0 ? (
        <ChartEmptyState message={emptyMessage} />
      ) : (
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={nonZero}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={84}
                paddingAngle={3}
              >
                {nonZero.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

interface QuantityBarChartProps {
  title: string
  description: string
  data: QuantityBarItem[]
  emptyMessage: string
}

/** Bar chart comparing sold vs. available harvest quantities in kg. */
export function QuantityBarChart({
  title,
  description,
  data,
  emptyMessage,
}: QuantityBarChartProps) {
  const hasData = data.some((item) => item.kg > 0)

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-5">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {!hasData ? (
        <ChartEmptyState message={emptyMessage} />
      ) : (
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--border)"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
                tickFormatter={(value: number) => `${value} kg`}
              />
              <Tooltip
                formatter={(value) => [`${Number(value ?? 0)} kg`, "Quantity"]}
              />
              <Bar dataKey="kg" radius={[8, 8, 0, 0]}>
                {data.map((entry) => (
                  <Cell key={entry.label} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
