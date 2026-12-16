"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { ArrowRight, CircleAlert, RefreshCw } from "lucide-react"

import { BatchGrid } from "@/components/batches/BatchGrid"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui-mod/EmptyState"
import { SectionHeading } from "@/components/ui-mod/SectionHeading"
import { apiFetch } from "@/lib/api"
import { API_PATHS } from "@/lib/constants"
import type { Batch, BatchListResponse } from "@/types/batch"

type LoadStatus = "loading" | "success" | "error"

function BatchCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-40" />
        <div className="flex items-center justify-between gap-3 pt-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-7 w-28 rounded-full" />
        </div>
      </div>
    </div>
  )
}

export function OpenHarvestBatches() {
  const [ status, setStatus ] = useState<LoadStatus>("loading")
  const [ batches, setBatches ] = useState<Batch[]>([])

  const loadBatches = useCallback(async (): Promise<Batch[]> => {
    const data = await apiFetch<BatchListResponse>(
      `${API_PATHS.batches}?limit=6&sort=harvest-soonest`
    )
    return data.batches
  }, [])

  useEffect(() => {
    let ignore = false
    loadBatches()
      .then((list) => {
        if (!ignore) {
          setBatches(list)
          setStatus("success")
        }
      })
      .catch(() => {
        if (!ignore) setStatus("error")
      })
    return () => {
      ignore = true
    }
  }, [ loadBatches ])

  const retryBatches = useCallback(() => {
    setStatus("loading")
    loadBatches()
      .then((list) => {
        setBatches(list)
        setStatus("success")
      })
      .catch(() => setStatus("error"))
  }, [ loadBatches ])

  return (
    <section className="section-spacing border-t border-border">
      <div className="section-container">
        <SectionHeading
          eyebrow="Open now"
          title="Open Harvest Batches"
          description="The latest upcoming harvests you can reserve right now — available kilograms shrink as buyers pre-order."
          action={
            <Link
              href="/batches"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              View all
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          }
        />

        <div className="mt-10">
          {status === "loading" ? (
            <div
              aria-hidden
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <BatchCardSkeleton key={index} />
              ))}
            </div>
          ) : status === "error" ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <CircleAlert aria-hidden className="size-6" />
              </span>

              <h3 className="mt-4 font-heading text-xl">
                Couldn&apos;t load harvest batches
              </h3>

              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Something went wrong while fetching the latest batches. Please
                try again.
              </p>

              <Button
                variant="outline"
                className="mt-5"
                type="button"
                onClick={retryBatches}
              >
                <RefreshCw aria-hidden className="size-4" />
                Retry
              </Button>
            </div>
          ) : batches.length === 0 ? (
            <EmptyState
              title="No open harvest batches yet"
              description="New harvests are posted by verified farmer groups — check back soon, or see how KrishiHaat works."
              action={
                <Link
                  href="/about"
                  className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Learn how it works
                </Link>
              }
            />
          ) : (
            <BatchGrid batches={batches} />
          )}
        </div>
      </div>
    </section>
  )
}
