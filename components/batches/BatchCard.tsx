import { memo } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, CalendarDays, MapPin, Wheat } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Batch } from "@/types/batch"

interface BatchCardProps {
  batch: Batch
}

const HARVEST_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

function formatHarvestDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return "—"
  return HARVEST_DATE_FORMATTER.format(date)
}

function BatchCardComponent({ batch }: BatchCardProps) {
  const isSoldOut = batch.availableKg === 0

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-float motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        {batch.image ? (
          <Image
            src={batch.image}
            alt={batch.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Wheat
              aria-hidden
              className="size-10 text-secondary-foreground/70"
            />
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-background/95 px-2.5 py-1 text-xs font-medium text-foreground">
          {batch.category}
        </span>
        {isSoldOut ? (
          <span className="absolute top-3 right-3 rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-destructive-foreground">
            Sold Out
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {batch.cropName}
          </p>
          <h3 className="mt-1 line-clamp-2 font-heading text-lg leading-snug">
            {batch.title}
          </h3>
        </div>

        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <MapPin aria-hidden className="size-3.5 shrink-0 text-primary" />
            {batch.district}
          </li>
          <li className="flex items-center gap-1.5">
            <CalendarDays
              aria-hidden
              className="size-3.5 shrink-0 text-primary"
            />
            {formatHarvestDate(batch.harvestDate)}
          </li>
        </ul>

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <span>
            <span className="font-heading text-xl font-semibold text-primary">
              ৳{batch.pricePerKg}
            </span>
            <span className="text-sm text-muted-foreground">/kg</span>
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium",
              isSoldOut
                ? "bg-destructive/10 text-destructive"
                : "bg-secondary text-secondary-foreground"
            )}
          >
            {isSoldOut ? "0 kg left" : `${batch.availableKg} kg left`}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <Wheat aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{batch.farmName}</span>
          </span>
          <Link
            href={`/batches/${batch._id}`}
            className={cn(
              buttonVariants({ size: "sm" }),
              "shrink-0 rounded-full"
            )}
          >
            View Details
            <ArrowRight />
          </Link>
        </div>
      </div>
    </article>
  )
}

export const BatchCard = memo(BatchCardComponent)
