"use client"

import { motion } from "motion/react"
import { BadgeCheck, HandCoins, ShieldCheck, Sprout } from "lucide-react"

import { SectionHeading } from "@/components/ui-mod/SectionHeading"
import { cn } from "@/lib/utils"

const REASONS = [
  {
    icon: HandCoins,
    title: "Fair Prices, No Middlemen",
    description:
      "Farmers keep what they earn and you pay less than the city mandi.",
  },
  {
    icon: BadgeCheck,
    title: "Verified Farmer Groups",
    description:
      "Every operator is verified by our admin team before posting a harvest.",
  },
  {
    icon: Sprout,
    title: "Picked After You Order",
    description:
      "Your kilograms are harvested for your order — never cold-stored for weeks.",
  },
  {
    icon: ShieldCheck,
    title: "Protected Payments",
    description:
      "SSLCommerz checkout, and a failed harvest turns paid orders into refund pending.",
  },
] as const

export function WhyBuyFromFarmers() {
  return (
    <section className="section-spacing border-t border-border">
      <div className="section-container">
        <SectionHeading
          eyebrow="Why KrishiHaat"
          title="Why Buy From Farmers"
          description="Straight from the farm means a fairer price for the grower and a fresher harvest for you."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {REASONS.map((reason, index) => (
            <motion.div
              key={reason.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="flex items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <span
                className={cn(
                  "flex size-12 shrink-0 items-center justify-center rounded-full",
                  index % 2 === 0
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-warning/25 text-warning-foreground"
                )}
              >
                <reason.icon aria-hidden className="size-6" />
              </span>
              <div>
                <h3 className="font-heading text-lg">{reason.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {reason.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
