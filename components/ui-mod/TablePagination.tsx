import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"

interface TablePaginationProps {
  page: number
  totalPages: number
  total: number
  singularLabel: string
  pluralLabel: string
  onPageChange: (nextPage: number) => void
}

/** Reusable Prev/Next table pagination driven by server pagination metadata. */
export function TablePagination({
  page,
  totalPages,
  total,
  singularLabel,
  pluralLabel,
  onPageChange,
}: TablePaginationProps) {
  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-muted-foreground">
        {total} {total === 1 ? singularLabel : pluralLabel} total
      </p>

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          <ChevronLeft aria-hidden className="size-4" />
          Previous
        </Button>

        <span
          aria-live="polite"
          className="text-sm whitespace-nowrap text-muted-foreground"
        >
          Page {page} of {Math.max(totalPages, 1)}
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight aria-hidden className="size-4" />
        </Button>
      </div>
    </div>
  )
}
