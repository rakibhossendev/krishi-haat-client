"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  CircleAlert,
  Loader2,
  Pencil,
  PlusCircle,
  Power,
  RefreshCw,
  Sprout,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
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
import { ConfirmModal } from "@/components/ui-mod/ConfirmModal"
import { EmptyState } from "@/components/ui-mod/EmptyState"
import { CropFormModal } from "@/components/forms/crop-form-modal"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { API_PATHS } from "@/lib/constants"
import type { AdminCropSummary } from "@/types/crop"

type LoadStatus = "loading" | "success" | "error"

function CropsSkeleton() {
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
 * Admin Manage Crops (`/dashboard/admin/crops`): full CRUD for crop master
 * data (add/edit modal, activate/deactivate toggle, delete with usage guard).
 */
export function CropsManager() {
  const router = useRouter()

  const [crops, setCrops] = useState<AdminCropSummary[]>([])
  const [status, setStatus] = useState<LoadStatus>("loading")
  const [error, setError] = useState<ApiError | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingCrop, setEditingCrop] = useState<AdminCropSummary | null>(null)
  const [cropPendingDelete, setCropPendingDelete] =
    useState<AdminCropSummary | null>(null)

  const [togglingIds, setTogglingIds] = useState<Set<string>>(() => new Set())
  const [deletingIds, setDeletingIds] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    const controller = new AbortController()

    api
      .get<AdminCropSummary[]>(`${API_PATHS.crops}/all`, {
        signal: controller.signal,
      })
      .then((data) => {
        setCrops(Array.isArray(data) ? data : [])
        setError(null)
        setStatus("success")
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        if (cause instanceof ApiError && cause.status === 401) {
          router.replace(
            `/login?redirect=${encodeURIComponent("/dashboard/admin/crops")}`
          )
          return
        }
        const apiError =
          cause instanceof ApiError
            ? cause
            : new ApiError("Could not load crops.", 0)
        setError(apiError)
        setStatus("error")
        if (apiError.status !== 403) {
          toast.error(apiError.message)
        }
      })

    return () => controller.abort()
  }, [refreshKey, router])

  const handleToggleStatus = async (crop: AdminCropSummary) => {
    if (togglingIds.has(crop._id)) return

    setTogglingIds((prev) => new Set(prev).add(crop._id))

    try {
      const updated = await api.patch<AdminCropSummary>(
        `${API_PATHS.crops}/${crop._id}/status`,
        { isActive: !crop.isActive }
      )
      setCrops((prev) =>
        prev.map((item) => (item._id === crop._id ? updated : item))
      )
      toast.success(
        updated.isActive
          ? `${updated.name} activated`
          : `${updated.name} deactivated`
      )
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 401) {
        router.replace(
          `/login?redirect=${encodeURIComponent("/dashboard/admin/crops")}`
        )
        return
      }
      const message =
        cause instanceof ApiError
          ? cause.message
          : "Could not update crop status."
      toast.error(message)
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev)
        next.delete(crop._id)
        return next
      })
    }
  }

  const handleDeleteConfirm = async () => {
    if (!cropPendingDelete) return
    const target = cropPendingDelete
    if (deletingIds.has(target._id)) return

    setDeletingIds((prev) => new Set(prev).add(target._id))

    try {
      await api.delete(`${API_PATHS.crops}/${target._id}`)
      setCrops((prev) => prev.filter((item) => item._id !== target._id))
      setCropPendingDelete(null)
      toast.success(`${target.name} deleted`)
    } catch (cause: unknown) {
      setCropPendingDelete(null)
      if (cause instanceof ApiError && cause.status === 401) {
        router.replace(
          `/login?redirect=${encodeURIComponent("/dashboard/admin/crops")}`
        )
        return
      }
      const message =
        cause instanceof ApiError ? cause.message : "Could not delete crop."
      toast.error(message)
    } finally {
      setDeletingIds((prev) => {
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
          <h1 className="font-heading text-2xl tracking-tight">Manage Crops</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, activate, or deactivate master crops used by harvest
            batches.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            setEditingCrop(null)
            setModalOpen(true)
          }}
        >
          <PlusCircle aria-hidden className="size-4" />
          Add Crop
        </Button>
      </div>

      {status === "loading" ? (
        <CropsSkeleton />
      ) : status === "error" && error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert aria-hidden className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl">
            {error.status === 403 ? "Access denied" : "Couldn't load crops"}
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
                setStatus("loading")
                setRefreshKey((k) => k + 1)
              }}
            >
              <RefreshCw aria-hidden className="size-4" />
              Retry
            </Button>
          ) : null}
        </div>
      ) : crops.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title="No crops added yet"
          description="Add your first crop to allow verified operators to list harvest batches."
          action={
            <Button
              type="button"
              onClick={() => {
                setEditingCrop(null)
                setModalOpen(true)
              }}
            >
              <PlusCircle aria-hidden className="size-4" />
              Add Crop
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Season</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right whitespace-nowrap">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {crops.map((crop) => {
                const isToggling = togglingIds.has(crop._id)
                const isDeleting = deletingIds.has(crop._id)
                const isBusy = isToggling || isDeleting

                return (
                  <TableRow key={crop._id}>
                    <TableCell>
                      {crop.image ? (
                        // Crop images are hosted URLs
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={crop.image}
                          alt={crop.name}
                          className="size-12 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="flex size-12 items-center justify-center rounded-lg border border-border bg-muted">
                          <Sprout
                            aria-hidden
                            className="size-5 text-muted-foreground"
                          />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{crop.name}</div>
                      <div className="max-w-[240px] truncate text-xs text-muted-foreground">
                        {crop.description}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{crop.category}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {crop.season}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          crop.isActive
                            ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                            : "bg-secondary text-muted-foreground"
                        }
                      >
                        {crop.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="inline-flex flex-nowrap items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(crop)}
                        >
                          {isToggling ? (
                            <Loader2
                              aria-hidden
                              className="size-3.5 animate-spin"
                            />
                          ) : (
                            <Power aria-hidden className="size-3.5" />
                          )}
                          {crop.isActive ? "Deactivate" : "Activate"}
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => {
                            setEditingCrop(crop)
                            setModalOpen(true)
                          }}
                          aria-label={`Edit ${crop.name}`}
                        >
                          <Pencil aria-hidden className="size-3.5" />
                          Edit
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={isBusy}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setCropPendingDelete(crop)}
                          title={
                            crop.batchesCount > 0
                              ? `Used by ${crop.batchesCount} batch(es)`
                              : `Delete ${crop.name}`
                          }
                          aria-label={`Delete ${crop.name}`}
                        >
                          {isDeleting ? (
                            <Loader2
                              aria-hidden
                              className="size-3.5 animate-spin"
                            />
                          ) : (
                            <Trash2 aria-hidden className="size-3.5" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <CropFormModal
        key={`${modalOpen ? "open" : "closed"}-${editingCrop?._id ?? "new"}`}
        open={modalOpen}
        crop={editingCrop}
        onOpenChange={setModalOpen}
        onSaved={(saved, isEdit) => {
          if (isEdit) {
            setCrops((prev) =>
              prev.map((item) => (item._id === saved._id ? saved : item))
            )
          } else {
            setCrops((prev) => [saved, ...prev])
          }
        }}
      />

      <ConfirmModal
        open={Boolean(cropPendingDelete)}
        onOpenChange={(open) => {
          if (!open) setCropPendingDelete(null)
        }}
        title="Delete crop"
        description={
          cropPendingDelete ? (
            <>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {cropPendingDelete.name}
              </span>
              ? Crops used by any harvest batch cannot be deleted and must be
              deactivated instead.
            </>
          ) : null
        }
        confirmLabel="Delete crop"
        isLoading={
          cropPendingDelete ? deletingIds.has(cropPendingDelete._id) : false
        }
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
