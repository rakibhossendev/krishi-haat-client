import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type AnyStatus =
  | "open"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "pending"
  | "confirmed"
  | "failed"
  | "unpaid"
  | "paid"
  | "refund_pending"
  | string

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  open: {
    label: "Open",
    className:
      "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  confirmed: {
    label: "Confirmed",
    className:
      "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  paid: {
    label: "Paid",
    className:
      "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  valid: {
    label: "Valid",
    className:
      "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  dispatched: {
    label: "Dispatched",
    className:
      "bg-sky-500/15 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
  },
  delivered: {
    label: "Delivered",
    className: "bg-primary/15 text-primary dark:bg-primary/20",
  },
  pending: {
    label: "Pending",
    className:
      "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  },
  unpaid: {
    label: "Unpaid",
    className:
      "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  },
  refund_pending: {
    label: "Refund Pending",
    className:
      "bg-amber-500/20 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  },
  cancelled: {
    label: "Cancelled",
    className:
      "bg-destructive/15 text-destructive dark:bg-destructive/20 dark:text-red-400",
  },
  failed: {
    label: "Failed",
    className:
      "bg-destructive/15 text-destructive dark:bg-destructive/20 dark:text-red-400",
  },
}

interface StatusBadgeProps {
  status: AnyStatus
  className?: string
}

/** Centralized status badge used across batch, order, and payment tables. */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const entry = STATUS_CONFIG[status] ?? {
    label: status,
    className: "bg-secondary text-secondary-foreground",
  }

  return (
    <Badge className={cn("font-medium", entry.className, className)}>
      {entry.label}
    </Badge>
  )
}
