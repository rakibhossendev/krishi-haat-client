import Link from "next/link"
import {
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  Pencil,
  Trash2,
  Truck,
  Wheat,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusBadge } from "@/components/ui-mod/StatusBadge"
import type { OperatorBatchSummary } from "@/types/batch"

function formatHarvestDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

interface MyBatchesTableProps {
  batches: OperatorBatchSummary[]
  updatingBatchIds: ReadonlySet<string>
  deletingBatchIds: ReadonlySet<string>
  onEdit: (batch: OperatorBatchSummary) => void
  onDeleteRequest: (batch: OperatorBatchSummary) => void
  onStatusChange: (
    batch: OperatorBatchSummary,
    targetStatus: "dispatched" | "delivered" | "cancelled"
  ) => void
}

/**
 * Operator My Batches table: image, title, crop, harvest date, sold/total kg,
 * price/kg, status badge, and status-driven actions.
 */
export function MyBatchesTable({
  batches,
  updatingBatchIds,
  deletingBatchIds,
  onEdit,
  onDeleteRequest,
  onStatusChange,
}: MyBatchesTableProps) {
  return (
    <Table className="min-w-[1060px]">
      <TableHeader>
        <TableRow>
          <TableHead>Image</TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Crop</TableHead>
          <TableHead>Harvest Date</TableHead>
          <TableHead>Sold / Total</TableHead>
          <TableHead>Price / kg</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right whitespace-nowrap">
            Actions
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {batches.map((batch) => {
          const isUpdating = updatingBatchIds.has(batch._id)
          const isDeleting = deletingBatchIds.has(batch._id)
          const isBusy = isUpdating || isDeleting

          return (
            <TableRow key={batch._id}>
              <TableCell>
                {batch.image ? (
                  // Batch images are hosted on ImageBB
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={batch.image}
                    alt={batch.title}
                    className="size-12 rounded-lg border border-border object-cover"
                  />
                ) : (
                  <div className="flex size-12 items-center justify-center rounded-lg border border-border bg-muted">
                    <Wheat
                      aria-hidden
                      className="size-5 text-muted-foreground"
                    />
                  </div>
                )}
              </TableCell>
              <TableCell className="max-w-[220px]">
                <div className="truncate font-medium" title={batch.title}>
                  {batch.title}
                </div>
                <div className="text-xs text-muted-foreground">
                  {batch.district}
                </div>
              </TableCell>
              <TableCell>{batch.cropName}</TableCell>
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
              <TableCell className="text-right whitespace-nowrap">
                <div className="inline-flex flex-nowrap items-center justify-end gap-1.5">
                  {batch.status === "open" ? (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => onStatusChange(batch, "dispatched")}
                        title="Mark batch as Dispatched"
                      >
                        {isUpdating ? (
                          <Loader2
                            aria-hidden
                            className="size-3.5 animate-spin"
                          />
                        ) : (
                          <Truck aria-hidden className="size-3.5" />
                        )}
                        Dispatch
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => onEdit(batch)}
                        title="Edit batch"
                        aria-label={`Edit ${batch.title}`}
                      >
                        <Pencil aria-hidden className="size-3.5" />
                        Edit
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => onStatusChange(batch, "cancelled")}
                        title="Cancel batch"
                      >
                        <Ban aria-hidden className="size-3.5" />
                        Cancel
                      </Button>

                      {batch.canDelete ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={isBusy}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => onDeleteRequest(batch)}
                          title={`Delete ${batch.title}`}
                          aria-label={`Delete ${batch.title}`}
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
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled
                          title={`Cannot delete: ${batch.confirmedOrdersCount} confirmed order(s) exist`}
                          aria-label={`Delete unavailable for ${batch.title} because confirmed orders exist`}
                        >
                          <Trash2 aria-hidden className="size-3.5 opacity-40" />
                        </Button>
                      )}
                    </>
                  ) : null}

                  {batch.status === "dispatched" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => onStatusChange(batch, "delivered")}
                      title="Mark batch as Delivered"
                    >
                      {isUpdating ? (
                        <Loader2
                          aria-hidden
                          className="size-3.5 animate-spin"
                        />
                      ) : (
                        <CheckCircle2 aria-hidden className="size-3.5" />
                      )}
                      Mark Delivered
                    </Button>
                  ) : null}

                  <Button
                    size="sm"
                    variant="ghost"
                    nativeButton={false}
                    render={
                      <Link
                        href={`/dashboard/operator/my-batches/${batch._id}`}
                      />
                    }
                  >
                    <Eye aria-hidden className="size-3.5" />
                    Orders
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
