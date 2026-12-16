import { BatchCard } from "@/components/batches/BatchCard"
import type { Batch } from "@/types/batch"
import { cn } from "@/lib/utils"

interface BatchGridProps {
  batches: Batch[]
  className?: string
}

/** Responsive 3 / 2 / 1 grid of equal-height batch cards. */
export function BatchGrid({ batches, className }: BatchGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",
        className
      )}
    >
      {batches.map((batch, index) => (
        <BatchCard key={batch._id} batch={batch} index={index} />
      ))}
    </div>
  )
}
