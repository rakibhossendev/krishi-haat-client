
import type { LucideIcon } from "lucide-react"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"

type StatsCardProps = {
  title: string
  value: string
  change: string
  positive?: boolean
  icon: LucideIcon
}

export function StatsCard({
  title,
  value,
  change,
  positive = true,
  icon: Icon,
}: StatsCardProps) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {title}
        </p>

        <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </div>
      </div>

      <h3 className="mt-4 text-2xl font-bold tracking-tight">
        {value}
      </h3>

      <div className="mt-2 flex items-center gap-1 text-xs">
        {positive ? (
          <ArrowUpRight className="size-3 text-green-600" />
        ) : (
          <ArrowDownRight className="size-3 text-red-500" />
        )}

        <span className={positive ? "text-green-600" : "text-red-500"}>
          {change}
        </span>

        <span className="text-muted-foreground">
          from last month
        </span>
      </div>
    </div>
  )
}
