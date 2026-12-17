"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { ArrowRight, CalendarDays, MapPin, Wheat } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import type { Batch } from "@/types/batch"
import { cn } from "@/lib/utils"

interface BatchCardProps {
  batch: Batch
  index?: number
}

function formatHarvestDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function BatchCard({ batch, index = 0 }: BatchCardProps) {
  const isSoldOut = batch.availableKg === 0

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      whileHover={{ y: -6 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow hover:shadow-float"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        {batch.image ? (
          // Batch image hosts are unrestricted seed/upload URLs; next/image
          // remotePatterns lands with them in the seed/image-upload phases.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={batch.image}
            alt={batch.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Wheat
              aria-hidden
              className="size-10 text-secondary-foreground/70"
            />
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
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
          <h3 className="mt-1 font-heading text-lg leading-snug">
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
    </motion.article>
  )
}
