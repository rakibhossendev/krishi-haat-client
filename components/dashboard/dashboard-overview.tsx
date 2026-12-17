"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  CircleAlert,
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusBadge } from "@/components/ui-mod/StatusBadge"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { API_PATHS } from "@/lib/constants"
import type { Role } from "@/types/auth"
import type {
  AdminDashboardStats,
  OperatorDashboardStats,
  RecentOrderSummary,
  RecentTransactionSummary,
  UserDashboardStats,
} from "@/types/dashboard"

import {
  QuantityBarChart,
  StatusDonutChart,
  TrendAreaChart,
} from "./charts/overview-chart"
import { StatsCard } from "./stats-card"

type LoadStatus = "loading" | "success" | "error"

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function DashboardOverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    </div>
  )
}

function RecentOrdersPanel({
  title,
  orders,
  emptyMessage,
}: {
  title: string
  orders: RecentOrderSummary[]
  emptyMessage: string
}) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <h3 className="font-semibold">{title}</h3>
      {orders.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <div className="mt-4 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="max-w-[180px] truncate font-medium">
                    {order.batchTitle}
                  </TableCell>
                  <TableCell>{order.quantityKg} kg</TableCell>
                  <TableCell>{formatBdt(order.totalAmount)}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}

function RecentTransactionsPanel({
  title,
  transactions,
  emptyMessage,
}: {
  title: string
  transactions: RecentTransactionSummary[]
  emptyMessage: string
}) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <h3 className="font-semibold">{title}</h3>
      {transactions.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <div className="mt-4 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction</TableHead>
                <TableHead>Crop</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx._id}>
                  <TableCell className="font-mono text-xs">
                    {tx.tranId}
                  </TableCell>
                  <TableCell>{tx.cropName}</TableCell>
                  <TableCell>{formatBdt(tx.amount)}</TableCell>
                  <TableCell>
                    <StatusBadge status={tx.status.toLowerCase()} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}

function AdminOverviewContent({ stats }: { stats: AdminDashboardStats }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl tracking-tight">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Platform-wide users, harvest batches, orders, and verified revenue.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value={formatBdt(stats.revenue.totalRevenue)}
          subtitle={`From ${stats.revenue.validPaymentsCount} valid payment(s)`}
          icon={Wallet}
        />
        <StatsCard
          title="Total Orders"
          value={String(stats.orders.total)}
          subtitle={`${stats.orders.byStatus.confirmed} confirmed · ${stats.orders.byStatus.delivered} delivered`}
          icon={ShoppingBag}
        />
        <StatsCard
          title="Total Users"
          value={String(stats.users.total)}
          subtitle={`${stats.users.verifiedOperators} verified · ${stats.users.unverifiedOperators} pending operators`}
          icon={Users}
        />
        <StatsCard
          title="Harvest Batches"
          value={String(stats.batches.total)}
          subtitle={`${stats.batches.byStatus.open} open · ${stats.batches.byStatus.dispatched} dispatched`}
          icon={Package}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TrendAreaChart
          title="Monthly Revenue"
          description="Valid payments received over the last 6 months"
          amountLabel="Revenue"
          data={stats.monthlyTrends}
          emptyMessage="No completed payments recorded in the last 6 months."
        />
        <StatusDonutChart
          title="Users & Operators"
          description="Account breakdown across the platform"
          data={[
            { name: "Buyers", value: stats.users.customers, color: "#1B4332" },
            {
              name: "Verified Operators",
              value: stats.users.verifiedOperators,
              color: "#52796F",
            },
            {
              name: "Pending Operators",
              value: stats.users.unverifiedOperators,
              color: "#F2C14E",
            },
            { name: "Admins", value: stats.users.admins, color: "#8FB996" },
          ]}
          emptyMessage="No user accounts registered yet."
        />
        <StatusDonutChart
          title="Batches by Status"
          description="Current lifecycle distribution of harvest batches"
          data={[
            {
              name: "Open",
              value: stats.batches.byStatus.open,
              color: "#1B4332",
            },
            {
              name: "Dispatched",
              value: stats.batches.byStatus.dispatched,
              color: "#52796F",
            },
            {
              name: "Delivered",
              value: stats.batches.byStatus.delivered,
              color: "#8FB996",
            },
            {
              name: "Cancelled",
              value: stats.batches.byStatus.cancelled,
              color: "#DC2626",
            },
          ]}
          emptyMessage="No harvest batches created yet."
        />
        <StatusDonutChart
          title="Orders by Status"
          description="Order fulfillment and cancellation distribution"
          data={[
            {
              name: "Pending",
              value: stats.orders.byStatus.pending,
              color: "#F2C14E",
            },
            {
              name: "Confirmed",
              value: stats.orders.byStatus.confirmed,
              color: "#1B4332",
            },
            {
              name: "Dispatched",
              value: stats.orders.byStatus.dispatched,
              color: "#52796F",
            },
            {
              name: "Delivered",
              value: stats.orders.byStatus.delivered,
              color: "#8FB996",
            },
            {
              name: "Cancelled / Failed",
              value:
                stats.orders.byStatus.cancelled + stats.orders.byStatus.failed,
              color: "#DC2626",
            },
          ]}
          emptyMessage="No orders placed yet."
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentOrdersPanel
          title="Recent Orders"
          orders={stats.recentOrders}
          emptyMessage="No orders have been placed yet."
        />
        <RecentTransactionsPanel
          title="Recent Transactions"
          transactions={stats.recentTransactions}
          emptyMessage="No payment transactions recorded yet."
        />
      </div>
    </div>
  )
}

function OperatorOverviewContent({ stats }: { stats: OperatorDashboardStats }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl tracking-tight">
          Operator Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overview of your harvest batches, sold quantities, and earnings.
        </p>
      </div>

      {!stats.isVerified ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-medium">Account verification pending</p>
            <p className="mt-0.5 text-amber-800/90 dark:text-amber-300/90">
              Your account is waiting for admin verification. You can create
              batches after you are verified.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Earnings"
          value={formatBdt(stats.earnings.totalEarnings)}
          subtitle={`From ${stats.earnings.validPaymentsCount} valid payment(s)`}
          icon={Wallet}
        />
        <StatsCard
          title="My Batches"
          value={String(stats.batches.total)}
          subtitle={`${stats.batches.byStatus.open} open · ${stats.batches.byStatus.delivered} delivered`}
          icon={Package}
        />
        <StatsCard
          title="Total Sold"
          value={`${stats.batches.soldKg} kg`}
          subtitle={`${stats.batches.availableKg} kg available across batches`}
          icon={Users}
        />
        <StatsCard
          title="Total Orders"
          value={String(stats.orders.total)}
          subtitle={`${stats.orders.byStatus.confirmed} confirmed · ${stats.orders.byStatus.dispatched} dispatched`}
          icon={ShoppingBag}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <TrendAreaChart
          title="Monthly Sales"
          description="Valid earnings over the last 6 months"
          amountLabel="Earnings"
          data={stats.monthlyTrends}
          emptyMessage="No completed sales in the last 6 months."
        />
        <StatusDonutChart
          title="Batch Status"
          description="Your harvest batches by lifecycle state"
          data={[
            {
              name: "Open",
              value: stats.batches.byStatus.open,
              color: "#1B4332",
            },
            {
              name: "Dispatched",
              value: stats.batches.byStatus.dispatched,
              color: "#52796F",
            },
            {
              name: "Delivered",
              value: stats.batches.byStatus.delivered,
              color: "#8FB996",
            },
            {
              name: "Cancelled",
              value: stats.batches.byStatus.cancelled,
              color: "#DC2626",
            },
          ]}
          emptyMessage="You have not published any batches yet."
        />
        <QuantityBarChart
          title="Sold vs Available"
          description="Aggregate inventory across your batches"
          data={[
            { label: "Sold (kg)", kg: stats.batches.soldKg, color: "#1B4332" },
            {
              label: "Available (kg)",
              kg: stats.batches.availableKg,
              color: "#8FB996",
            },
          ]}
          emptyMessage="No batch inventory recorded yet."
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Recent Batches</h3>
            <Button
              size="sm"
              variant="ghost"
              nativeButton={false}
              render={<Link href="/dashboard/operator/my-batches" />}
            >
              View all
            </Button>
          </div>
          {stats.recentBatches.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              You have not created any harvest batches yet.
            </p>
          ) : (
            <div className="mt-4 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Sold / Total</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.recentBatches.map((batch) => (
                    <TableRow key={batch._id}>
                      <TableCell className="max-w-[180px] truncate font-medium">
                        {batch.title}
                      </TableCell>
                      <TableCell>
                        {batch.soldKg} / {batch.totalKg} kg
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={batch.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        <RecentOrdersPanel
          title="Recent Orders"
          orders={stats.recentOrders}
          emptyMessage="No buyer pre-orders received yet."
        />
      </div>
    </div>
  )
}

function UserOverviewContent({ stats }: { stats: UserDashboardStats }) {
  const activeOrders =
    stats.orders.byStatus.confirmed + stats.orders.byStatus.dispatched

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl tracking-tight">
          Buyer Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your harvest pre-orders, quantities purchased, and spending.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Spending"
          value={formatBdt(stats.spending.totalSpending)}
          subtitle={`From ${stats.spending.validPaymentsCount} valid payment(s)`}
          icon={Wallet}
        />
        <StatsCard
          title="Total Orders"
          value={String(stats.orders.total)}
          subtitle={`${stats.orders.byStatus.delivered} delivered · ${stats.orders.byStatus.cancelled} cancelled`}
          icon={ShoppingBag}
        />
        <StatsCard
          title="Active Orders"
          value={String(activeOrders)}
          subtitle={`${stats.orders.byStatus.confirmed} confirmed · ${stats.orders.byStatus.dispatched} dispatched`}
          icon={Package}
        />
        <StatsCard
          title="Produce Purchased"
          value={`${stats.orders.totalKgPurchased} kg`}
          subtitle="Across confirmed and delivered orders"
          icon={Users}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TrendAreaChart
          title="Monthly Spending"
          description="Your completed payments over the last 6 months"
          amountLabel="Spending"
          data={stats.monthlyTrends}
          emptyMessage="No completed payments in the last 6 months."
        />
        <StatusDonutChart
          title="Orders by Status"
          description="Breakdown of your pre-orders"
          data={[
            {
              name: "Pending",
              value: stats.orders.byStatus.pending,
              color: "#F2C14E",
            },
            {
              name: "Confirmed",
              value: stats.orders.byStatus.confirmed,
              color: "#1B4332",
            },
            {
              name: "Dispatched",
              value: stats.orders.byStatus.dispatched,
              color: "#52796F",
            },
            {
              name: "Delivered",
              value: stats.orders.byStatus.delivered,
              color: "#8FB996",
            },
            {
              name: "Cancelled / Failed",
              value:
                stats.orders.byStatus.cancelled + stats.orders.byStatus.failed,
              color: "#DC2626",
            },
          ]}
          emptyMessage="You have not placed any pre-orders yet."
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentOrdersPanel
          title="Recent Orders"
          orders={stats.recentOrders}
          emptyMessage="You have not placed any pre-orders yet."
        />
        <RecentTransactionsPanel
          title="Recent Transactions"
          transactions={stats.recentTransactions}
          emptyMessage="No payment transactions recorded yet."
        />
      </div>
    </div>
  )
}

interface DashboardOverviewProps {
  role: Role
}

/**
 * Role-aware Dashboard Overview: fetches real MongoDB aggregations from
 * `GET /api/dashboard/{admin|operator|user}` with loading, error, and empty states.
 */
export function DashboardOverview({ role }: DashboardOverviewProps) {
  const router = useRouter()
  const [status, setStatus] = useState<LoadStatus>("loading")
  const [error, setError] = useState<ApiError | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [data, setData] = useState<
    AdminDashboardStats | OperatorDashboardStats | UserDashboardStats | null
  >(null)

  useEffect(() => {
    const controller = new AbortController()

    api
      .get<AdminDashboardStats | OperatorDashboardStats | UserDashboardStats>(
        `${API_PATHS.dashboard}/${role}`,
        { signal: controller.signal }
      )
      .then((result) => {
        setData(result)
        setError(null)
        setStatus("success")
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        if (cause instanceof ApiError && cause.status === 401) {
          router.replace(
            `/login?redirect=${encodeURIComponent(`/dashboard/${role}`)}`
          )
          return
        }
        setError(
          cause instanceof ApiError
            ? cause
            : new ApiError("Could not load dashboard statistics.", 0)
        )
        setStatus("error")
      })

    return () => controller.abort()
  }, [role, refreshKey, router])

  if (status === "loading") {
    return <DashboardOverviewSkeleton />
  }

  if (status === "error" || !data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <CircleAlert aria-hidden className="size-6" />
        </span>
        <h2 className="mt-4 font-heading text-xl">
          Couldn&apos;t load dashboard statistics
        </h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error?.message ?? "Please try again."}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => {
            setStatus("loading")
            setRefreshKey((k) => k + 1)
          }}
        >
          <RefreshCw aria-hidden className="size-4" />
          Retry
        </Button>
      </div>
    )
  }

  if (role === "admin") {
    return <AdminOverviewContent stats={data as AdminDashboardStats} />
  }
  if (role === "operator") {
    return <OperatorOverviewContent stats={data as OperatorDashboardStats} />
  }
  return <UserOverviewContent stats={data as UserDashboardStats} />
}
