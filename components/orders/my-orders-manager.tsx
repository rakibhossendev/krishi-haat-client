"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CircleAlert, RefreshCw, ShoppingCart, Wheat } from "lucide-react"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmptyState } from "@/components/ui-mod/EmptyState"
import { StatusBadge } from "@/components/ui-mod/StatusBadge"
import { TablePagination } from "@/components/ui-mod/TablePagination"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { API_PATHS } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { PaginationMeta } from "@/types/api"
import type { OrderStatus } from "@/types/batch"
import type { Order } from "@/types/order"

type LoadStatus = "loading" | "success" | "error"
type StatusFilter = "all" | OrderStatus

const PAGE_SIZE = 10

const STATUS_FILTERS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
]

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function MyOrdersSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="space-y-3" aria-hidden>
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    </div>
  )
}

/**
 * Buyer My Orders (`/dashboard/user/orders`): fetches the authenticated buyer's
 * pre-orders from `GET /api/orders/my`, with status filters and pagination.
 */
export function MyOrdersManager() {
  const router = useRouter()

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [orders, setOrders] = useState<Order[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading")
  const [error, setError] = useState<ApiError | null>(null)

  const requestIdRef = useRef(0)

  useEffect(() => {
    const requestId = ++requestIdRef.current
    const controller = new AbortController()

    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    })
    if (statusFilter !== "all") {
      params.set("status", statusFilter)
    }

    api
      .getWithMeta<Order[]>(`${API_PATHS.orders}/my?${params.toString()}`, {
        signal: controller.signal,
      })
      .then((result) => {
        if (requestId !== requestIdRef.current) return
        setOrders(result.data ?? [])
        setPagination(result.pagination ?? null)
        setError(null)
        setLoadStatus("success")
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return
        }

        if (cause instanceof ApiError && cause.status === 401) {
          router.replace(
            `/login?redirect=${encodeURIComponent("/dashboard/user/orders")}`
          )
          return
        }

        const apiError =
          cause instanceof ApiError
            ? cause
            : new ApiError("Could not load your orders.", 0)
        setError(apiError)
        setLoadStatus("error")
        if (apiError.status !== 403) {
          toast.error(apiError.message)
        }
      })

    return () => controller.abort()
  }, [statusFilter, page, refreshKey, router])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl tracking-tight">My Orders</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your harvest pre-orders, quantities, and payment status.
          </p>
        </div>

        <Link
          href="/batches"
          className={cn(
            buttonVariants({ size: "default" }),
            "self-start rounded-full sm:self-auto"
          )}
        >
          <ShoppingCart aria-hidden className="size-4" />
          Browse Harvests
        </Link>
      </div>

      <div
        role="group"
        aria-label="Filter orders by status"
        className="flex flex-wrap gap-2"
      >
        {STATUS_FILTERS.map((filter) => (
          <Button
            key={filter.value}
            type="button"
            size="sm"
            variant={statusFilter === filter.value ? "default" : "outline"}
            aria-pressed={statusFilter === filter.value}
            onClick={() => {
              if (filter.value === statusFilter) return
              setStatusFilter(filter.value)
              setPage(1)
              setLoadStatus("loading")
            }}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {loadStatus === "loading" ? (
        <MyOrdersSkeleton />
      ) : loadStatus === "error" && error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert aria-hidden className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl">
            {error.status === 403 ? "Access denied" : "Couldn't load orders"}
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {error.message}
          </p>
          {error.status !== 403 ? (
            <Button
              type="button"
              variant="outline"
              className="mt-5"
              onClick={() => {
                setLoadStatus("loading")
                setRefreshKey((k) => k + 1)
              }}
            >
              <RefreshCw aria-hidden className="size-4" />
              Retry
            </Button>
          ) : null}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title={
            statusFilter !== "all"
              ? `No ${statusFilter} orders`
              : "No pre-orders yet"
          }
          description={
            statusFilter !== "all"
              ? "Try another status filter or view all of your orders."
              : "Browse open harvest batches to place your first farm-to-home pre-order."
          }
          action={
            statusFilter !== "all" ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStatusFilter("all")
                  setPage(1)
                  setLoadStatus("loading")
                }}
              >
                Show all orders
              </Button>
            ) : (
              <Link
                href="/batches"
                className={cn(
                  buttonVariants({ size: "default" }),
                  "rounded-full"
                )}
              >
                Browse Harvest Batches
              </Link>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Table className="min-w-[880px]">
            <TableHeader>
              <TableRow>
                <TableHead>Batch</TableHead>
                <TableHead>Farm</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Harvest Date</TableHead>
                <TableHead>Order Status</TableHead>
                <TableHead>Payment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {order.image ? (
                        // Batch snapshot image
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={order.image}
                          alt={order.batchTitle}
                          className="size-10 shrink-0 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
                          <Wheat
                            aria-hidden
                            className="size-4 text-muted-foreground"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <Link
                          href={`/batches/${order.batchId}`}
                          className="block max-w-[210px] truncate font-medium hover:text-primary hover:underline"
                          title={order.batchTitle}
                        >
                          {order.batchTitle}
                        </Link>
                        <div className="font-mono text-xs text-muted-foreground">
                          {order.tranId}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{order.farmName || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {order.quantityKg} kg
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap">
                    {formatBdt(order.totalAmount)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    <time dateTime={order.harvestDate}>
                      {formatDate(order.harvestDate)}
                    </time>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.paymentStatus} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {loadStatus === "success" && orders.length > 0 && pagination ? (
        <TablePagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          singularLabel="order"
          pluralLabel="orders"
          onPageChange={(nextPage) => {
            setPage(nextPage)
            setLoadStatus("loading")
          }}
        />
      ) : null}
    </div>
  )
}
