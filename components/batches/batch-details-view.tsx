"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { notFound, useRouter } from "next/navigation"
import {
  ArrowLeft,
  CalendarDays,
  CircleAlert,
  MapPin,
  Package,
  RefreshCw,
  ShoppingCart,
  Sprout,
  Truck,
  UserRound,
  Wheat,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { OrderModal } from "@/components/forms/order-modal"
import { StatusBadge } from "@/components/ui-mod/StatusBadge"
import { resolveRole } from "@/components/layout/UserMenu"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { authClient } from "@/lib/auth-client"
import { API_PATHS } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Batch } from "@/types/batch"

type LoadStatus = "loading" | "success" | "error" | "not_found"

function formatHarvestDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function BatchDetailsSkeleton() {
  return (
    <section className="section-spacing">
      <div className="section-container space-y-6">
        <Skeleton className="h-9 w-40" />
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-11 w-44 rounded-full" />
          </div>
        </div>
      </div>
    </section>
  )
}

interface BatchDetailsViewProps {
  batchId: string
}

/**
 * Public Batch Details (`/batches/[id]`): displays full harvest info,
 * available/total progress bar, operator summary card, and role-aware
 * Pre-order Now gating.
 */
export function BatchDetailsView({ batchId }: BatchDetailsViewProps) {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()

  const [batch, setBatch] = useState<Batch | null>(null)
  const [isHarvestPassed, setIsHarvestPassed] = useState(false)
  const [orderModalOpen, setOrderModalOpen] = useState(false)
  const [status, setStatus] = useState<LoadStatus>("loading")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    api
      .get<Batch>(`${API_PATHS.batches}/public/${batchId}`, {
        signal: controller.signal,
      })
      .then((data) => {
        setBatch(data)
        setIsHarvestPassed(new Date(data.harvestDate).getTime() <= Date.now())
        setErrorMessage(null)
        setStatus("success")
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        if (
          cause instanceof ApiError &&
          (cause.status === 404 || cause.status === 400)
        ) {
          setStatus("not_found")
          return
        }
        setErrorMessage(
          cause instanceof ApiError
            ? cause.message
            : "Could not load batch details."
        )
        setStatus("error")
      })

    return () => controller.abort()
  }, [batchId, refreshKey])

  if (status === "not_found") {
    notFound()
  }

  if (status === "loading") {
    return <BatchDetailsSkeleton />
  }

  if (status === "error" || !batch) {
    return (
      <section className="section-spacing">
        <div className="section-container">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert aria-hidden className="size-6" />
            </span>
            <h1 className="mt-4 font-heading text-xl">
              Couldn&apos;t load harvest batch
            </h1>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {errorMessage ?? "Please try again."}
            </p>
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
          </div>
        </div>
      </section>
    )
  }

  const soldKg = Math.max(0, batch.totalKg - batch.availableKg)
  const availablePct =
    batch.totalKg > 0
      ? Math.min(100, Math.round((batch.availableKg / batch.totalKg) * 100))
      : 0

  const isSoldOut = batch.availableKg <= 0
  const isNotOpen = batch.status !== "open"

  let unavailableReason: string | null = null
  if (isNotOpen) {
    unavailableReason = `This batch is currently ${batch.status} and not accepting pre-orders.`
  } else if (isSoldOut) {
    unavailableReason = "This harvest batch is sold out."
  } else if (isHarvestPassed) {
    unavailableReason = "The harvest date for this batch has passed."
  }

  const isLoggedIn = Boolean(session?.user)
  const userRole = session?.user ? resolveRole(session.user.role) : null
  const isNonBuyerRole = userRole === "operator" || userRole === "admin"

  return (
    <section className="section-spacing">
      <div className="section-container space-y-8">
        <div>
          <Link
            href="/batches"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "-ml-2"
            )}
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to Harvest Batches
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          {/* Left: Large Image + Available/Total Progress Card */}
          <div className="space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-secondary shadow-card">
              {batch.image ? (
                // Batch image hosted URL
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={batch.image}
                  alt={batch.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <Wheat
                    aria-hidden
                    className="size-14 text-secondary-foreground/70"
                  />
                </div>
              )}
              <span className="absolute top-4 left-4 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
                {batch.category}
              </span>
              {isSoldOut ? (
                <span className="absolute top-4 right-4 rounded-full bg-destructive px-3 py-1 text-xs font-semibold text-destructive-foreground">
                  Sold Out
                </span>
              ) : null}
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Harvest Availability</span>
                <span className="text-muted-foreground">
                  <strong className="text-foreground">
                    {batch.availableKg} kg
                  </strong>{" "}
                  available of {batch.totalKg} kg
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={batch.availableKg}
                aria-valuemin={0}
                aria-valuemax={batch.totalKg}
                aria-label="Available harvest kilograms"
                className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-secondary"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${availablePct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {soldKg} kg already pre-ordered ({availablePct}% remaining)
              </p>
            </div>
          </div>

          {/* Right: Batch Info, Pricing, Operator Summary & Pre-Order CTA */}
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="gap-1">
                  <Sprout aria-hidden className="size-3.5" />
                  {batch.cropName}
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <MapPin aria-hidden className="size-3.5" />
                  {batch.district}
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <CalendarDays aria-hidden className="size-3.5" />
                  Harvest: {formatHarvestDate(batch.harvestDate)}
                </Badge>
                <StatusBadge status={batch.status} />
              </div>

              <h1 className="font-heading text-3xl tracking-tight sm:text-4xl">
                {batch.title}
              </h1>

              <p className="leading-relaxed text-muted-foreground">
                {batch.description}
              </p>
            </div>

            {/* Pricing Block */}
            <div className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Price per kg</p>
                <p className="mt-1 font-heading text-2xl font-semibold text-primary">
                  ৳{batch.pricePerKg}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Minimum Order</p>
                <p className="mt-1 flex items-center gap-1.5 text-base font-semibold">
                  <Package aria-hidden className="size-4 text-primary" />
                  {batch.minOrderKg} kg
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Delivery Charge</p>
                <p className="mt-1 flex items-center gap-1.5 text-base font-semibold">
                  <Truck aria-hidden className="size-4 text-primary" />
                  {batch.deliveryCharge === 0
                    ? "Free"
                    : `৳${batch.deliveryCharge}`}
                </p>
              </div>
            </div>

            {/* Operator Summary Card */}
            <div className="rounded-2xl border border-border bg-secondary/40 p-5">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Farmer Group / Operator
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">Farm Name</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium">
                    <Wheat aria-hidden className="size-4 text-primary" />
                    {batch.farmName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Operator</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium">
                    <UserRound aria-hidden className="size-4 text-primary" />
                    {batch.operatorName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">District</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium">
                    <MapPin aria-hidden className="size-4 text-primary" />
                    {batch.operatorDistrict || batch.district}
                  </p>
                </div>
              </div>
            </div>

            {/* Pre-Order Gating */}
            <div className="space-y-2">
              {isSessionPending ? (
                <Skeleton className="h-11 w-44 rounded-full" />
              ) : isNonBuyerRole ? (
                <div className="space-y-2">
                  <Button
                    type="button"
                    size="lg"
                    disabled
                    className="rounded-full px-6"
                  >
                    <ShoppingCart aria-hidden className="size-4" />
                    Pre-order Now
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    Only buyers can place orders.
                  </p>
                </div>
              ) : unavailableReason ? (
                <div className="space-y-2">
                  <Button
                    type="button"
                    size="lg"
                    disabled
                    className="rounded-full px-6"
                  >
                    <ShoppingCart aria-hidden className="size-4" />
                    {isSoldOut ? "Sold Out" : "Pre-order Unavailable"}
                  </Button>
                  <p className="text-sm text-destructive">
                    {unavailableReason}
                  </p>
                </div>
              ) : !isLoggedIn ? (
                <Button
                  type="button"
                  size="lg"
                  className="rounded-full px-6"
                  onClick={() =>
                    router.push(
                      `/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`
                    )
                  }
                >
                  <ShoppingCart aria-hidden className="size-4" />
                  Pre-order Now
                </Button>
              ) : (
                <Button
                  type="button"
                  size="lg"
                  className="rounded-full px-6"
                  onClick={() => setOrderModalOpen(true)}
                >
                  <ShoppingCart aria-hidden className="size-4" />
                  Pre-order Now
                </Button>
              )}
            </div>
          </div>
        </div>

        {!isSessionPending &&
        isLoggedIn &&
        !isNonBuyerRole &&
        !unavailableReason &&
        session?.user ? (
          <OrderModal
            open={orderModalOpen}
            onOpenChange={setOrderModalOpen}
            batch={batch}
            buyerName={session.user.name}
            buyerEmail={session.user.email}
            defaultPhone={session.user.phone}
            defaultDistrict={session.user.district}
            defaultAddress={session.user.address}
          />
        ) : null}
      </div>
    </section>
  )
}
