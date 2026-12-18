"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AlertTriangle, CheckCircle2, CircleAlert, Loader2 } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui-mod/StatusBadge"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { API_PATHS } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Order } from "@/types/order"

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const tranId = searchParams.get("tranId") ?? ""
  const orderId = searchParams.get("orderId") ?? ""
  const ref = orderId || tranId

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(Boolean(ref))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!ref) return
    const controller = new AbortController()
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0
    const maxAttempts = 5

    const fetchOrderStatus = () => {
      attempts += 1
      api
        .get<Order>(`${API_PATHS.orders}/my/${encodeURIComponent(ref)}`, {
          signal: controller.signal,
        })
        .then((data) => {
          if (controller.signal.aborted) return
          if (data.status === "pending" && attempts < maxAttempts) {
            retryTimer = setTimeout(fetchOrderStatus, 2000)
            return
          }
          setOrder(data)
          setError(null)
          setLoading(false)
        })
        .catch((cause: unknown) => {
          if (controller.signal.aborted) return
          setError(
            cause instanceof ApiError
              ? cause.message
              : "Could not verify order status from the server."
          )
          setLoading(false)
        })
    }

    fetchOrderStatus()

    return () => {
      controller.abort()
      if (retryTimer) clearTimeout(retryTimer)
    }
  }, [ref])

  if (loading) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <Loader2 aria-hidden className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Verifying your payment status with the server…
        </p>
      </div>
    )
  }

  if (!ref || error || !order) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-card">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <CircleAlert aria-hidden className="size-7" />
        </span>
        <h1 className="mt-4 font-heading text-2xl">
          Payment Verification Unavailable
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error ??
            "We could not locate a verified order reference. Please check My Orders."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/user/orders"
            className={cn(buttonVariants({ size: "default" }), "rounded-full")}
          >
            Go to My Orders
          </Link>
          <Link
            href="/batches"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "rounded-full"
            )}
          >
            Browse Batches
          </Link>
        </div>
      </div>
    )
  }

  const isConfirmedPaid =
    order.status === "confirmed" && order.paymentStatus === "paid"
  const isSoldOutRefund =
    order.status === "cancelled" && order.paymentStatus === "refund_pending"

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-8 shadow-card">
      <div className="text-center">
        <span
          className={cn(
            "mx-auto flex size-14 items-center justify-center rounded-full",
            isConfirmedPaid
              ? "bg-emerald-500/15 text-emerald-700"
              : "bg-amber-500/15 text-amber-700"
          )}
        >
          {isConfirmedPaid ? (
            <CheckCircle2 aria-hidden className="size-7" />
          ) : (
            <AlertTriangle aria-hidden className="size-7" />
          )}
        </span>

        <h1 className="mt-4 font-heading text-2xl">
          {isConfirmedPaid
            ? "Pre-Order Confirmed!"
            : isSoldOutRefund
              ? "Batch Sold Out — Refund Pending"
              : "Payment Pending Verification"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isConfirmedPaid
            ? "Your payment has been verified with Stripe and your harvest share is reserved."
            : isSoldOutRefund
              ? "The remaining kilograms were claimed right before your payment completed. Your payment is recorded and marked Refund Pending."
              : "Your payment is still awaiting server-side confirmation."}
        </p>
      </div>

      <div className="mt-6 space-y-2.5 rounded-xl border border-border bg-muted/30 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Batch</span>
          <span className="font-medium">{order.batchTitle}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Quantity</span>
          <span className="font-medium">{order.quantityKg} kg</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Total Amount</span>
          <span className="font-medium">
            ৳{order.totalAmount.toLocaleString("en-BD")}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Transaction ID</span>
          <span className="font-mono text-xs">{order.tranId}</span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-muted-foreground">Order / Payment</span>
          <div className="flex gap-1.5">
            <StatusBadge status={order.status} />
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard/user/orders"
          className={cn(buttonVariants({ size: "default" }), "rounded-full")}
        >
          Go to My Orders
        </Link>
        <Link
          href="/batches"
          className={cn(
            buttonVariants({ variant: "outline", size: "default" }),
            "rounded-full"
          )}
        >
          Browse More Harvests
        </Link>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <section className="section-spacing">
      <div className="section-container">
        <Suspense
          fallback={
            <div className="flex min-h-[40vh] items-center justify-center">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          }
        >
          <PaymentSuccessContent />
        </Suspense>
      </div>
    </section>
  )
}
