"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  CircleAlert,
  CreditCard,
  RefreshCw,
  Search,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { useDebounce } from "@/hooks/use-debounce"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { API_PATHS } from "@/lib/constants"
import type { PaginationMeta } from "@/types/api"
import type {
  AdminPaymentsResponseData,
  PaymentRecord,
  PaymentRecordStatus,
} from "@/types/payment"

type LoadStatus = "loading" | "success" | "error"
type StatusFilter = "all" | PaymentRecordStatus

const PAGE_SIZE = 10
const SEARCH_DEBOUNCE_MS = 400

const STATUS_FILTERS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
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

function TransactionsSkeleton() {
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
 * Admin Transactions (`/dashboard/admin/transactions`): displays total valid
 * revenue above a filterable, searchable, paginated table of all `payments`.
 */
export function AdminTransactionsManager() {
  const router = useRouter()

  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [totalValidRevenue, setTotalValidRevenue] = useState(0)
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading")
  const [error, setError] = useState<ApiError | null>(null)

  const requestIdRef = useRef(0)

  useEffect(() => {
    if (search !== debouncedSearch) return

    const requestId = ++requestIdRef.current
    const controller = new AbortController()

    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    })
    if (statusFilter !== "all") params.set("status", statusFilter)
    if (debouncedSearch) params.set("search", debouncedSearch)

    api
      .getWithMeta<AdminPaymentsResponseData>(
        `${API_PATHS.payments}/admin?${params.toString()}`,
        { signal: controller.signal }
      )
      .then((result) => {
        if (requestId !== requestIdRef.current) return
        setPayments(result.data?.payments ?? [])
        setTotalValidRevenue(result.data?.totalValidRevenue ?? 0)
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
            `/login?redirect=${encodeURIComponent("/dashboard/admin/transactions")}`
          )
          return
        }

        const apiError =
          cause instanceof ApiError
            ? cause
            : new ApiError("Could not load transactions.", 0)
        setError(apiError)
        setLoadStatus("error")
        if (apiError.status !== 403) {
          toast.error(apiError.message)
        }
      })

    return () => controller.abort()
  }, [search, debouncedSearch, statusFilter, page, refreshKey, router])

  const hasActiveFilters = debouncedSearch.length > 0 || statusFilter !== "all"

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl tracking-tight">Transactions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor all SSLCommerz payment records and total validated platform
            revenue.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-3.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Wallet aria-hidden className="size-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Valid Revenue</p>
            <p className="text-xl font-bold tracking-tight">
              {formatBdt(totalValidRevenue)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
              setLoadStatus("loading")
            }}
            placeholder="Search tranId, buyer, operator, or crop…"
            aria-label="Search transactions"
            className="pl-9"
          />
        </div>

        <div
          role="group"
          aria-label="Filter transactions by status"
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
      </div>

      {loadStatus === "loading" ? (
        <TransactionsSkeleton />
      ) : loadStatus === "error" && error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert aria-hidden className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl">
            {error.status === 403
              ? "Access denied"
              : "Couldn't load transactions"}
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
          title={
            hasActiveFilters
              ? "No transactions match your filters"
              : "No transactions recorded yet"
          }
          description={
            hasActiveFilters
              ? "Try another status filter or search term."
              : "Payment records will appear here once buyers complete pre-order checkouts."
          }
          action={
            hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearch("")
                  setStatusFilter("all")
                  setPage(1)
                  setLoadStatus("loading")
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Table className="min-w-[960px]">
            <TableHeader>
              <TableRow>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Operator</TableHead>
                <TableHead>Crop</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment._id}>
                  <TableCell className="font-mono text-xs">
                    {payment.tranId}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {payment.buyerEmail}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {payment.operatorEmail}
                  </TableCell>
                  <TableCell className="font-medium">
                    {payment.cropName}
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
          singularLabel="transaction"
          pluralLabel="transactions"
          onPageChange={(nextPage) => {
            setPage(nextPage)
            setLoadStatus("loading")
          }}
        />
      ) : null}
    </div>
  )
}
