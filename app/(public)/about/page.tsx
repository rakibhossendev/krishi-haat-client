import Link from "next/link"
import type { Metadata } from "next"
import {
  ArrowRight,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sprout,
  Users,
} from "lucide-react"

import { HowItWorks } from "@/components/sections/HowItWorks"
import { WhyBuyFromFarmers } from "@/components/sections/WhyBuyFromFarmers"
import { buttonVariants } from "@/components/ui/button"
import { SectionHeading } from "@/components/ui-mod/SectionHeading"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn how KrishiHaat connects verified farmer cooperatives across Bangladesh directly with city buyers through transparent harvest pre-orders.",
}

const STAKEHOLDERS = [
  {
    icon: Users,
    role: "City Buyers",
    description:
      "Browse upcoming seasonal harvests by crop and district, pre-order the exact kilograms you need, pay securely via SSLCommerz, and track every order from farm to doorstep.",
  },
  {
    icon: Sprout,
    role: "Verified Farmer Groups (Operators)",
    description:
      "Verified cooperatives list harvest batches before picking, lock in fair demand upfront, manage dispatches and deliveries, and protect buyers if weather affects a harvest.",
  },
  {
    icon: ShieldCheck,
    role: "Platform Governance (Admin)",
    description:
      "Admins verify farmer groups before they can publish harvests, curate the master crop catalog, and monitor platform-wide batches and transactions.",
  },
] as const

export default function AboutPage() {
  return (
    <div>
      {/* Mission Hero */}
      <section className="section-spacing">
        <div className="section-container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              About KrishiHaat
            </p>
            <h1 className="mt-2 font-heading text-3xl tracking-tight sm:text-5xl">
              Farm-to-Home Harvest Pre-Orders Across Bangladesh
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              In Bangladesh, seasonal produce like Rajshahi Himsagar mangoes,
              Dinajpur lychees, Chinigura aromatic rice, Sundarbans honey, and
              river fish often pass through three to four middlemen before
              reaching city kitchens. KrishiHaat replaces that chain with
              direct, verified harvest pre-orders.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/batches"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full px-6"
                )}
              >
                Browse Open Harvests
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-full px-6"
                )}
              >
                Join as Buyer or Operator
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stakeholders */}
      <section className="section-spacing border-t border-border">
        <div className="section-container">
          <SectionHeading
            eyebrow="Who we serve"
            title="Built for Growers and Buyers Alike"
            description="Every role on KrishiHaat is designed around transparent pricing, verified origins, and predictable harvests."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STAKEHOLDERS.map((item) => (
              <div
                key={item.role}
                className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                  <item.icon aria-hidden className="size-6" />
                </span>
                <h3 className="mt-5 font-heading text-xl">{item.role}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reuse existing How It Works & Why Buy From Farmers sections */}
      <HowItWorks />
      <WhyBuyFromFarmers />

      {/* Contact */}
      <section className="section-spacing border-t border-border">
        <div className="section-container">
          <div className="grid gap-8 rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Get in touch
              </p>
              <h2 className="mt-1 font-heading text-2xl tracking-tight sm:text-3xl">
                Questions about a harvest or operator verification?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Reach out to our Dhaka support team for help with pre-orders,
                cooperative onboarding, or batch verification.
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Mail aria-hidden className="size-4" />
                </span>
                <span>support@krishihaat.com</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Phone aria-hidden className="size-4" />
                </span>
                <span>+880 1700-000000</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <MapPin aria-hidden className="size-4" />
                </span>
                <span>Dhaka, Bangladesh</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
