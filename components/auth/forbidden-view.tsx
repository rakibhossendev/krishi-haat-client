import Link from "next/link"
import { LayoutDashboard, ShieldAlert, Sprout } from "lucide-react"

import { GoBackButton } from "@/components/auth/go-back-button"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ForbiddenViewProps = {
  dashboardHref?: string
}

export function ForbiddenView({
  dashboardHref = "/dashboard",
}: ForbiddenViewProps) {
  return (
    <main className="relative flex min-h-[80vh] w-full items-center justify-center overflow-hidden bg-background px-4 py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,var(--color-primary)/8%,transparent_55%)]"
      />

      <div className="w-full max-w-lg rounded-3xl border border-border/80 bg-card/95 p-8 text-center shadow-sm backdrop-blur sm:p-10">
        <div className="mx-auto mb-6 flex items-center justify-center gap-3">
          <div className="flex size-14 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/10 text-destructive">
            <ShieldAlert aria-hidden className="size-7" />
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          <Sprout aria-hidden className="size-3.5 text-primary" />
          <span>403 — Access Denied</span>
        </div>

        <h1 className="mt-5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          You don&apos;t have permission to be here.
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          Looks like you&apos;ve reached a space that&apos;s not available for
          your account.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href={dashboardHref}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full gap-2 rounded-full px-6 sm:w-auto"
            )}
          >
            <LayoutDashboard aria-hidden className="size-4" />
            Go to My Dashboard
          </Link>

          <GoBackButton />
        </div>
      </div>
    </main>
  )
}
