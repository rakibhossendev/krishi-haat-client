import Link from "next/link"
import { ArrowLeft, Sprout } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="mx-auto max-w-md text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Sprout aria-hidden className="size-8" />
        </span>
        <h1 className="mt-6 font-heading text-3xl tracking-tight">
          Harvest not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page or harvest batch you are looking for does not exist or may
          have been removed.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className={cn(buttonVariants({ size: "default" }), "rounded-full")}
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to Home
          </Link>
          <Link
            href="/batches"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "rounded-full"
            )}
          >
            Browse Harvests
          </Link>
        </div>
      </div>
    </main>
  )
}
