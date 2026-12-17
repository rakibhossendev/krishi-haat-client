"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  RefreshCw,
  ShoppingCart,
} from "lucide-react"
import { toast } from "sonner"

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
import { EmptyState } from "@/components/ui-mod/EmptyState"
import { StatusBadge } from "@/components/ui-mod/StatusBadge"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { API_PATHS } from "@/lib/constants"
import type { PaginationMeta } from "@/types/api"
import type { BatchOrderItem, OperatorBatchSummary } from "@/types/batch"

type LoadStatus = "loading" | "success" | "error"

const PAGE_SIZE = 10

function formatDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

interface BatchOrdersViewProps {
  batchId: string
}

/**
 * Operator Batch Orders page (`/dashboard/operator/my-batches/[id]`):
 * displays the owned batch summary and paginated orders from `GET /api/batches/:id/orders`.
 */
export function BatchOrdersView({ batchId }: BatchOrdersViewProps) {
  const router = useRouter()

  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [batch, setBatch] = useState<OperatorBatchSummary | null>(null)
  const [orders, setOrders] = useState<BatchOrderItem[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [status, setStatus] = useState<LoadStatus>("loading")
  const [error, setError] = useState<ApiError | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    })

    Promise.all([
      api.get<OperatorBatchSummary>(`${API_PATHS.batches}/${batchId}`, {
        signal: controller.signal,
      }),
      api.getWithMeta<BatchOrderItem[]>(
        `${API_PATHS.batches}/${batchId}/orders?${params.toString()}`,
        { signal: controller.signal }
      ),
    ])
      .then(([batchData, ordersResult]) => {
        setBatch(batchData)
        setOrders(ordersResult.data ?? [])
        setPagination(ordersResult.pagination ?? null)
        setError(null)
        setStatus("success")
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return

        if (cause instanceof ApiError && cause.status === 401) {
          router.replace(
            `/login?redirect=${encodeURIComponent(`/dashboard/operator/my-batches/${batchId}`)}`
          )
          return
        }

        const apiError =
          cause instanceof ApiError
            ? cause
            : new ApiError("Could not load batch orders.", 0)
        setError(apiError)
        setStatus("error")
        if (apiError.status !== 403 && apiError.status !== 404) {
          toast.error(apiError.message)
        }
      })

    return () => controller.abort()
  }, [batchId, page, refreshKey, router])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2"
            nativeButton={false}
            render={<Link href="/dashboard/operator/my-batches" />}
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to My Batches
          </Button>
          <h1 className="font-heading text-2xl tracking-tight">
            {batch ? batch.title : "Batch Orders"}
          </h1>
          {batch ? (
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{batch.cropName}</span>
              <span>•</span>
              <span>
                {batch.soldKg} / {batch.totalKg} kg sold
              </span>
              <span>•</span>
              <StatusBadge status={batch.status} />
            </div>
          ) : null}
        </div>
      </div>

      {status === "loading" ? (
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="space-y-3" aria-hidden>
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        </div>
      ) : status === "error" && error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert aria-hidden className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl">
            {error.status === 403
              ? "Access denied"
              : error.status === 404
                ? "Batch not found"
                : "Couldn't load orders"}
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {error.message}
          </p>
          {error.status !== 403 && error.status !== 404 ? (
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
          ) : null}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="No orders yet for this batch"
          description="Buyers who pre-order from this harvest batch will appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Order Status</TableHead>
                <TableHead>Payment Status</TableHead>
                <TableHead className="text-right">Total Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {order._id}
                  </TableCell>
                  <TableCell className="font-medium">
                    {order.buyerName}
                  </TableCell>
                  <TableCell>{order.quantityKg} kg</TableCell>
                  <TableCell className="text-muted-foreground">
                    <time dateTime={order.createdAt}>
                      {formatDate(order.createdAt)}
                    </time>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.paymentStatus} />
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    BDT {order.totalAmount}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {status === "success" && orders.length > 0 && pagination ? (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            {pagination.total} {pagination.total === 1 ? "order" : "orders"}{" "}
            total
          </p>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1))
                setStatus("loading")
              }}
            >
              <ChevronLeft aria-hidden className="size-4" />
              Previous
            </Button>
            <span className="text-sm whitespace-nowrap text-muted-foreground">
              Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => {
                setPage((p) => p + 1)
                setStatus("loading")
              }}
            >
              Next
              <ChevronRight aria-hidden className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
