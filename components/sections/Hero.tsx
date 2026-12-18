import Link from "next/link"
import { ArrowRight, BadgeCheck, Leaf, Truck } from "lucide-react"

import { HeroIllustration } from "@/components/sections/HeroIllustration"

const TRUST_POINTS = [
  {
    icon: Leaf,
    title: "Fresh From The Farm",
    description: "Picked after your pre-order — never cold-stored.",
  },
  {
    icon: BadgeCheck,
    title: "Verified Farmer Groups",
    description: "Every operator is checked by our admin team.",
  },
  {
    icon: Truck,
    title: "Harvest-Day Delivery",
    description: "Delivered to your door right after harvest.",
  },
] as const

export function Hero() {
  return (
    <section className="bg-glow-green relative overflow-hidden">
      <div className="section-container grid gap-12 py-14 md:py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-medium tracking-wide text-secondary-foreground uppercase">
            <Leaf aria-hidden className="size-3.5" />
            Farm-to-home harvest pre-orders
          </span>

          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl">
            Pre-order This Season&apos;s{" "}
            <span className="text-primary">Harvest,</span> Straight From the
            Farmer
          </h1>

          <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            Skip the middlemen. Reserve kilograms straight from verified farmer
            groups and get them delivered fresh after harvest.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/batches"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 text-base font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              Browse Harvests
              <ArrowRight aria-hidden className="size-4" />
            </Link>

            <Link
              href="/register"
              className="inline-flex h-11 items-center justify-center rounded-md bg-warning px-6 text-base font-medium text-warning-foreground shadow-sm transition-colors hover:bg-warning/90"
            >
              Sell Your Harvest
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-2xl border border-border shadow-card">
            <HeroIllustration />
          </div>

          <div className="absolute top-6 -left-3 hidden items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-float sm:flex lg:-left-6">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <Leaf aria-hidden className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Harvest-fresh</p>
              <p className="text-xs text-muted-foreground">
                Picked after you pre-order
              </p>
            </div>
          </div>

          <div className="absolute -right-3 bottom-6 hidden items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-float sm:flex lg:-right-6">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-warning/25 text-warning-foreground">
              <Truck aria-hidden className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Harvest-day delivery</p>
              <p className="text-xs text-muted-foreground">
                Straight to your door
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="section-container">
        <div className="grid gap-6 border-t border-border pt-8 pb-14 sm:grid-cols-3 md:pb-16">
          {TRUST_POINTS.map((point) => (
            <div key={point.title} className="flex items-start gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                <point.icon aria-hidden className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">{point.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {point.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
