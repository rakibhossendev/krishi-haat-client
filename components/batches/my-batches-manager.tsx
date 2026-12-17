"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Package,
  PlusCircle,
  RefreshCw,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ConfirmModal } from "@/components/ui-mod/ConfirmModal"
import { EmptyState } from "@/components/ui-mod/EmptyState"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { API_PATHS } from "@/lib/constants"
import type { PaginationMeta } from "@/types/api"
import type {
  BatchStatus,
  BatchStatusUpdateResult,
  OperatorBatchSummary,
} from "@/types/batch"
import type { Crop } from "@/types/crop"

import { EditBatchModal } from "./edit-batch-modal"
import { MyBatchesTable } from "./my-batches-table"

type LoadStatus = "loading" | "success" | "error"
type StatusFilter = "all" | BatchStatus

const PAGE_SIZE = 10

const STATUS_FILTERS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]

function MyBatchesSkeleton() {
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
 * Operator My Batches management surface: fetches the operator's batches
 * from `GET /api/batches/my-batches`, supports status filtering, pagination,
 * editing open batches, deleting eligible batches, and status transitions.
 */
export function MyBatchesManager() {
  const router = useRouter()

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [batches, setBatches] = useState<OperatorBatchSummary[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading")
  const [error, setError] = useState<ApiError | null>(null)

  const [crops, setCrops] = useState<Crop[]>([])
  const [editingBatch, setEditingBatch] = useState<OperatorBatchSummary | null>(
    null
  )
  const [batchPendingDelete, setBatchPendingDelete] =
    useState<OperatorBatchSummary | null>(null)
  const [batchPendingCancel, setBatchPendingCancel] =
    useState<OperatorBatchSummary | null>(null)

  const [updatingBatchIds, setUpdatingBatchIds] = useState<Set<string>>(
    () => new Set()
  )
  const [deletingBatchIds, setDeletingBatchIds] = useState<Set<string>>(
    () => new Set()
  )

  const requestIdRef = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    api
      .get<Crop[]>(API_PATHS.crops, { signal: controller.signal })
      .then((data) => setCrops(Array.isArray(data) ? data : []))
      .catch(() => {
        // Edit modal falls back gracefully if crops couldn't be preloaded.
      })
    return () => controller.abort()
  }, [])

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
      .getWithMeta<OperatorBatchSummary[]>(
        `${API_PATHS.batches}/my-batches?${params.toString()}`,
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
            `/login?redirect=${encodeURIComponent("/dashboard/operator/my-batches")}`
          )
          return
        }

        const apiError =
          cause instanceof ApiError
            ? cause
            : new ApiError("Could not load your batches.", 0)
        setError(apiError)
        setLoadStatus("error")
        if (apiError.status !== 403) {
          toast.error(apiError.message)
        }
      })

    return () => controller.abort()
  }, [statusFilter, page, refreshKey, router])

  const executeStatusTransition = async (
    batch: OperatorBatchSummary,
    targetStatus: "dispatched" | "delivered" | "cancelled"
  ) => {
    if (updatingBatchIds.has(batch._id)) return

    setUpdatingBatchIds((prev) => new Set(prev).add(batch._id))

    try {
      const result = await api.patch<BatchStatusUpdateResult>(
        `${API_PATHS.batches}/${batch._id}/status`,
        { status: targetStatus }
      )

      setBatches((prev) =>
        prev.map((item) =>
          item._id === batch._id
            ? {
                ...item,
                ...result.batch,
                canDelete: false,
              }
            : item
        )
      )

      if (targetStatus === "cancelled") {
        setBatchPendingCancel(null)
        toast.success(
          result.refundPendingOrdersCount > 0
            ? `Batch cancelled. ${result.refundPendingOrdersCount} paid order(s) marked Refund Pending.`
            : "Batch cancelled."
        )
      } else {
        toast.success(`Batch marked as ${result.batch.status}.`)
      }
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 401) {
        router.replace(
          `/login?redirect=${encodeURIComponent("/dashboard/operator/my-batches")}`
        )
        return
      }
      const message =
        cause instanceof ApiError
          ? cause.message
          : "Could not update batch status."
      toast.error(message)
    } finally {
      setUpdatingBatchIds((prev) => {
        const next = new Set(prev)
        next.delete(batch._id)
        return next
      })
    }
  }

  const handleStatusAction = (
    batch: OperatorBatchSummary,
    targetStatus: "dispatched" | "delivered" | "cancelled"
  ) => {
    if (targetStatus === "cancelled") {
      setBatchPendingCancel(batch)
      return
    }
    void executeStatusTransition(batch, targetStatus)
  }

  const handleDeleteConfirm = async () => {
    if (!batchPendingDelete) return
    const target = batchPendingDelete
    if (deletingBatchIds.has(target._id)) return

    setDeletingBatchIds((prev) => new Set(prev).add(target._id))

    try {
      await api.delete(`${API_PATHS.batches}/${target._id}`)
      setBatchPendingDelete(null)
      toast.success(`"${target.title}" deleted`)

      if (batches.length === 1 && page > 1) {
        setPage((prev) => Math.max(1, prev - 1))
        setLoadStatus("loading")
      } else {
        setLoadStatus("loading")
        setRefreshKey((k) => k + 1)
      }
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 401) {
        setBatchPendingDelete(null)
        router.replace(
          `/login?redirect=${encodeURIComponent("/dashboard/operator/my-batches")}`
        )
        return
      }
      const message =
        cause instanceof ApiError
          ? cause.message
          : "Could not delete harvest batch."
      toast.error(message)
    } finally {
      setDeletingBatchIds((prev) => {
        const next = new Set(prev)
        next.delete(target._id)
        return next
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl tracking-tight">My Batches</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your harvest batches, track sales, and update fulfillment
            status.
          </p>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/dashboard/operator/add-batch" />}
          className="self-start sm:self-auto"
        >
          <PlusCircle aria-hidden className="size-4" />
          Add a Batch
        </Button>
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

      {loadStatus === "loading" ? (
        <MyBatchesSkeleton />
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
            statusFilter !== "all"
              ? `No ${statusFilter} batches`
              : "No harvest batches yet"
          }
          description={
            statusFilter !== "all"
              ? "Try another status filter or view all batches."
              : "Publish your first upcoming harvest batch to start accepting pre-orders."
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
                Show all batches
              </Button>
            ) : (
              <Button
                nativeButton={false}
                render={<Link href="/dashboard/operator/add-batch" />}
              >
                <PlusCircle aria-hidden className="size-4" />
                Add a Batch
              </Button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <MyBatchesTable
            batches={batches}
            updatingBatchIds={updatingBatchIds}
            deletingBatchIds={deletingBatchIds}
            onEdit={setEditingBatch}
            onDeleteRequest={setBatchPendingDelete}
            onStatusChange={handleStatusAction}
          />
        </div>
      )}

      {loadStatus === "success" && batches.length > 0 && pagination ? (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            {pagination.total} {pagination.total === 1 ? "batch" : "batches"}{" "}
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
                setLoadStatus("loading")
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
                setLoadStatus("loading")
              }}
            >
              Next
              <ChevronRight aria-hidden className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}

      <EditBatchModal
        key={editingBatch?._id ?? "closed"}
        batch={editingBatch}
        crops={crops}
        onOpenChange={(open) => {
          if (!open) setEditingBatch(null)
        }}
        onUpdated={(updated) => {
          setBatches((prev) =>
            prev.map((item) => (item._id === updated._id ? updated : item))
          )
        }}
      />

      <ConfirmModal
        open={Boolean(batchPendingDelete)}
        onOpenChange={(open) => {
          if (!open) setBatchPendingDelete(null)
        }}
        title="Delete harvest batch"
        description={
          batchPendingDelete ? (
            <>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {batchPendingDelete.title}
              </span>{" "}
              ({batchPendingDelete.cropName})? Deletion is only allowed when no
              confirmed orders exist.
            </>
          ) : null
        }
        confirmLabel="Delete batch"
        isLoading={
          batchPendingDelete
            ? deletingBatchIds.has(batchPendingDelete._id)
            : false
        }
        onConfirm={handleDeleteConfirm}
      />

      <ConfirmModal
        open={Boolean(batchPendingCancel)}
        onOpenChange={(open) => {
          if (!open) setBatchPendingCancel(null)
        }}
        title="Cancel harvest batch"
        description={
          batchPendingCancel ? (
            <>
              Are you sure you want to cancel{" "}
              <span className="font-medium text-foreground">
                {batchPendingCancel.title}
              </span>
              ? Any paid orders on this batch will be marked{" "}
              <span className="font-medium text-foreground">
                Refund Pending
              </span>
              . This action does not immediately refund money to buyers.
            </>
          ) : null
        }
        confirmLabel="Cancel batch"
        isLoading={
          batchPendingCancel
            ? updatingBatchIds.has(batchPendingCancel._id)
            : false
        }
        onConfirm={() => {
          if (batchPendingCancel) {
            return executeStatusTransition(batchPendingCancel, "cancelled")
          }
        }}
      />
    </div>
  )
}
