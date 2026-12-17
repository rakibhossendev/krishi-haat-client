"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { CircleAlert, Package, RefreshCw, Search, Wheat } from "lucide-react"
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
import type { BatchStatus, OperatorBatchSummary } from "@/types/batch"

type LoadStatus = "loading" | "success" | "error"
type StatusFilter = "all" | BatchStatus

const PAGE_SIZE = 10
const SEARCH_DEBOUNCE_MS = 400

const STATUS_FILTERS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]

function formatHarvestDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function AdminBatchesSkeleton() {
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
 * Admin All Batches (`/dashboard/admin/batches`): read-only table of every
 * harvest batch across the platform with status filter, search, and pagination.
 */
export function AdminBatchesManager() {
  const router = useRouter()

  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [batches, setBatches] = useState<OperatorBatchSummary[]>([])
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
      .getWithMeta<OperatorBatchSummary[]>(
        `${API_PATHS.batches}/admin?${params.toString()}`,
        { signal: controller.signal }
      )
      .then((result) => {
        if (requestId !== requestIdRef.current) return
        setBatches(result.data ?? [])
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
            `/login?redirect=${encodeURIComponent("/dashboard/admin/batches")}`
          )
          return
        }

        const apiError =
          cause instanceof ApiError
            ? cause
            : new ApiError("Could not load harvest batches.", 0)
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
      <div>
        <h1 className="font-heading text-2xl tracking-tight">All Batches</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor every harvest batch across all operators, sales progress, and
          status.
        </p>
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
            placeholder="Search batch, crop, or operator…"
            aria-label="Search batches by title, crop, or operator"
            className="pl-9"
          />
        </div>

        <div
          role="group"
          aria-label="Filter batches by status"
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
        <AdminBatchesSkeleton />
      ) : loadStatus === "error" && error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert aria-hidden className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl">
            {error.status === 403 ? "Access denied" : "Couldn't load batches"}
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
      ) : batches.length === 0 ? (
        <EmptyState
          icon={Package}
          title={
            hasActiveFilters
              ? "No batches match your filters"
              : "No harvest batches yet"
          }
          description={
            hasActiveFilters
              ? "Try another status filter or search term."
              : "Batches published by verified operators will appear here."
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
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow>
                <TableHead>Batch</TableHead>
                <TableHead>Operator</TableHead>
                <TableHead>Crop</TableHead>
                <TableHead>Harvest Date</TableHead>
                <TableHead>Sold / Total</TableHead>
                <TableHead>Price / kg</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {batches.map((batch) => (
                <TableRow key={batch._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {batch.image ? (
                        // Batch image is hosted URL
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={batch.image}
                          alt={batch.title}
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
                        <div
                          className="max-w-[210px] truncate font-medium"
                          title={batch.title}
                        >
                          {batch.title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {batch.district}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{batch.operatorName}</div>
                    <div className="text-xs text-muted-foreground">
                      {batch.farmName || batch.operatorEmail}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>{batch.cropName}</div>
                    <div className="text-xs text-muted-foreground">
                      {batch.category}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    <time dateTime={batch.harvestDate}>
                      {formatHarvestDate(batch.harvestDate)}
                    </time>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="font-medium">{batch.soldKg}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      / {batch.totalKg} kg
                    </span>
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap">
                    BDT {batch.pricePerKg}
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

      {loadStatus === "success" && batches.length > 0 && pagination ? (
        <TablePagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          singularLabel="batch"
          pluralLabel="batches"
          onPageChange={(nextPage) => {
            setPage(nextPage)
            setLoadStatus("loading")
          }}
        />
      ) : null}
    </div>
  )
}
