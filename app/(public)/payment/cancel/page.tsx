"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Ban } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function PaymentCancelContent() {
  const searchParams = useSearchParams()
  const tranId = searchParams.get("tranId")

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-card">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-700">
        <Ban aria-hidden className="size-7" />
      </span>
      <h1 className="mt-4 font-heading text-2xl">Payment Cancelled</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        You cancelled the SSLCommerz checkout, and{" "}
        <strong className="text-foreground">nothing was charged</strong>.
      </p>
      {tranId ? (
        <p className="mt-3 font-mono text-xs text-muted-foreground">
          Reference: {tranId}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/batches"
          className={cn(buttonVariants({ size: "default" }), "rounded-full")}
        >
          Browse Harvest Batches
        </Link>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "outline", size: "default" }),
            "rounded-full"
          )}
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}

export default function PaymentCancelPage() {
  return (
    <section className="section-spacing">
      <div className="section-container">
        <Suspense fallback={null}>
          <PaymentCancelContent />
        </Suspense>
      </div>
    </section>
  )
}
