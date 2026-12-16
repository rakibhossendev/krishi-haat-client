import Link from "next/link"
import { Leaf } from "lucide-react"

import { cn } from "@/lib/utils"

interface BrandLogoProps {
  className?: string
}

/** KrishiHaat brand mark — same style and size on every page (assignment). */
export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn("flex shrink-0 items-center gap-2", className)}
      aria-label="KrishiHaat home"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary">
        <Leaf aria-hidden className="size-5 text-primary" />
      </span>
      <span className="font-heading text-xl font-semibold tracking-tight">
        Krishi<span className="text-primary">Haat</span>
      </span>
    </Link>
  )
}
