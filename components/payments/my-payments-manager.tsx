"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CircleAlert, CreditCard, RefreshCw } from "lucide-react"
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
import type { PaymentRecord } from "@/types/payment"

type LoadStatus = "loading" | "success" | "error"

const PAGE_SIZE = 10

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

function MyPaymentsSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="space-y-3" aria-hidden>
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    </div>
  )
}

/**
 * Buyer Payment History (`/dashboard/user/payments`): fetches the authenticated
 * buyer's transaction records from `GET /api/payments/my` with pagination.
 */
export function MyPaymentsManager() {
  const router = useRouter()

  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [payments, setPayments] = useState<PaymentRecord[]>([])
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

    api
      .getWithMeta<PaymentRecord[]>(
        `${API_PATHS.payments}/my?${params.toString()}`,
        { signal: controller.signal }
      )
      .then((result) => {
        if (requestId !== requestIdRef.current) return
        setPayments(result.data ?? [])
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
            `/login?redirect=${encodeURIComponent("/dashboard/user/payments")}`
          )
          return
        }

        const apiError =
          cause instanceof ApiError
            ? cause
            : new ApiError("Could not load payment history.", 0)
        setError(apiError)
        setLoadStatus("error")
        if (apiError.status !== 403) {
          toast.error(apiError.message)
        }
      })

    return () => controller.abort()
  }, [page, refreshKey, router])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl tracking-tight">
          Payment History
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review all of your SSLCommerz pre-order transactions and payment
          outcomes.
        </p>
      </div>

      {loadStatus === "loading" ? (
        <MyPaymentsSkeleton />
      ) : loadStatus === "error" && error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert aria-hidden className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl">
            {error.status === 403
              ? "Access denied"
              : "Couldn't load payment history"}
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
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments recorded yet"
          description="Your SSLCommerz payment records will appear here after you place a pre-order."
          action={
            <Link
              href="/batches"
              className={cn(
                buttonVariants({ size: "default" }),
                "rounded-full"
              )}
            >
              Browse Harvest Batches
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                <TableHead>Crop</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment._id}>
                  <TableCell className="font-medium">
                    {payment.cropName}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {payment.tranId}
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap">
                    {formatBdt(payment.amount)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {payment.cardType || "—"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={payment.status.toLowerCase()} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    <time dateTime={payment.createdAt}>
                      {formatDate(payment.createdAt)}
                    </time>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {loadStatus === "success" && payments.length > 0 && pagination ? (
        <TablePagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          singularLabel="payment"
          pluralLabel="payments"
          onPageChange={(nextPage) => {
            setPage(nextPage)
            setLoadStatus("loading")
          }}
        />
      ) : null}
    </div>
  )
}
