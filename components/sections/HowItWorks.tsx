"use client"

import { motion } from "motion/react"
import { CreditCard, Scale, Search, Truck } from "lucide-react"

import { SectionHeading } from "@/components/ui-mod/SectionHeading"

const STEPS = [
  {
    icon: Search,
    title: "Choose a Harvest",
    description: "Browse open batches by crop, district and harvest date.",
  },
  {
    icon: Scale,
    title: "Pre-order in kg",
    description:
      "Reserve the exact kilograms you need, from the minimum order up.",
  },
  {
    icon: CreditCard,
    title: "Pay Securely",
    description: "Checkout with SSLCommerz — cards, bKash and more.",
  },
  {
    icon: Truck,
    title: "Get It Delivered After Harvest",
    description:
      "Your order is dispatched and delivered right after the harvest.",
  },
] as const

export function HowItWorks() {
  return (
    <section className="section-spacing border-t border-border">
      <div className="section-container">
        <SectionHeading
          eyebrow="How it works"
          title="How KrishiHaat Works"
          description="Four simple steps from browsing the harvest to your door."
        />

        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                  <step.icon aria-hidden className="size-6" />
                </span>
                <span className="font-heading text-3xl font-semibold text-primary/25">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-5 font-heading text-lg">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {step.description}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
