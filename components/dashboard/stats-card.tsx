import type { LucideIcon } from "lucide-react"

type StatsCardProps = {
  title: string
  value: string
  subtitle?: string
  icon: LucideIcon
}

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: StatsCardProps) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>

        <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon aria-hidden className="size-4" />
        </div>
      </div>

      <h3 className="mt-4 text-2xl font-bold tracking-tight">{value}</h3>

      {subtitle ? (
        <p className="mt-2 text-xs text-muted-foreground">{subtitle}</p>
      ) : null}
    </div>
  )
}
