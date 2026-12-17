import { Suspense } from "react"
import type { Metadata } from "next"

import { PublicBatchesBrowser } from "@/components/batches/public-batches-browser"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Harvest Batches",
  description:
    "Browse upcoming farm-to-home harvest batches across Bangladesh, filter by crop category or district, and pre-order directly from verified farmer groups.",
}

function BatchesFallback() {
  return (
    <section className="section-spacing">
      <div className="section-container space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-80 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </section>
  )
}

export default function BatchesPage() {
  return (
    <Suspense fallback={<BatchesFallback />}>
      <PublicBatchesBrowser />
    </Suspense>
  )
}
