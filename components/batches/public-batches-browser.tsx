"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  RefreshCw,
  Search,
  Wheat,
  X,
} from "lucide-react"

import { BatchGrid } from "@/components/batches/BatchGrid"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui-mod/EmptyState"
import { useDebounce } from "@/hooks/use-debounce"
import { api } from "@/lib/api/api-client"
import { API_PATHS, CROP_CATEGORIES, DISTRICTS } from "@/lib/constants"
import type { Batch, BatchListResponse } from "@/types/batch"

type LoadStatus = "loading" | "success" | "error"
type SortOption = "harvest-soonest" | "price-asc" | "price-desc"

const PAGE_LIMIT = 9
const SEARCH_DEBOUNCE_MS = 400

const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: "harvest-soonest", label: "Harvest Date: Soonest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
]

function BatchCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-40" />
        <div className="flex items-center justify-between gap-3 pt-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-7 w-28 rounded-full" />
        </div>
      </div>
    </div>
  )
}

function buildPageNumbers(current: number, totalPages: number): number[] {
  const pages: number[] = []
  const start = Math.max(1, current - 2)
  const end = Math.min(totalPages, current + 2)
  for (let p = start; p <= end; p += 1) {
    pages.push(p)
  }
  return pages
}

/**
 * Public Harvest Batches (`/batches`): server-side search, category/district
 * filters, sorting, and 9/page pagination driven by URL search params
 * (Challenges 1 & 3).
 */
export function PublicBatchesBrowser() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const urlSearch = searchParams.get("search") ?? ""
  const urlCategory = searchParams.get("category") ?? ""
  const urlDistrict = searchParams.get("district") ?? ""
  const rawSort = searchParams.get("sort")
  const urlSort: SortOption =
    rawSort === "price-asc" ||
    rawSort === "price-desc" ||
    rawSort === "harvest-soonest"
      ? rawSort
      : "harvest-soonest"
  const rawPage = Number(searchParams.get("page"))
  const urlPage = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1

  const [searchInput, setSearchInput] = useState(urlSearch)
  const debouncedSearch = useDebounce(searchInput, SEARCH_DEBOUNCE_MS)

  const [batches, setBatches] = useState<Batch[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [status, setStatus] = useState<LoadStatus>("loading")
  const [refreshKey, setRefreshKey] = useState(0)

  const requestIdRef = useRef(0)

  const pushUrlParams = (updates: {
    search?: string
    category?: string
    district?: string
    sort?: SortOption
    page?: number
  }) => {
    const next = new URLSearchParams()
    const nextSearch = updates.search !== undefined ? updates.search : urlSearch
    const nextCategory =
      updates.category !== undefined ? updates.category : urlCategory
    const nextDistrict =
      updates.district !== undefined ? updates.district : urlDistrict
    const nextSort = updates.sort !== undefined ? updates.sort : urlSort
    const nextPage = updates.page !== undefined ? updates.page : urlPage

    if (nextSearch) next.set("search", nextSearch)
    if (nextCategory) next.set("category", nextCategory)
    if (nextDistrict) next.set("district", nextDistrict)
    if (nextSort && nextSort !== "harvest-soonest") next.set("sort", nextSort)
    if (nextPage > 1) next.set("page", String(nextPage))

    const qs = next.toString()
    router.push(qs ? `/batches?${qs}` : "/batches")
  }

  // Push debounced search into URL (resets page to 1)
  useEffect(() => {
    const trimmed = debouncedSearch.trim()
    if (trimmed === urlSearch) return
    pushUrlParams({ search: trimmed, page: 1 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  // Fetch from server whenever URL params change
  useEffect(() => {
    const requestId = ++requestIdRef.current
    const controller = new AbortController()

    const params = new URLSearchParams({
      page: String(urlPage),
      limit: String(PAGE_LIMIT),
      sort: urlSort,
    })
    if (urlSearch) params.set("search", urlSearch)
    if (urlCategory) params.set("category", urlCategory)
    if (urlDistrict) params.set("district", urlDistrict)

    api
      .get<BatchListResponse>(`${API_PATHS.batches}?${params.toString()}`, {
        signal: controller.signal,
      })
      .then((data) => {
        if (requestId !== requestIdRef.current) return
        setBatches(data.batches ?? [])
        setTotal(data.total ?? 0)
        setTotalPages(Math.max(1, data.totalPages ?? 1))
        setStatus("success")
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return
        }
        void cause
        setStatus("error")
      })

    return () => controller.abort()
  }, [urlSearch, urlCategory, urlDistrict, urlSort, urlPage, refreshKey])

  const hasActiveFilters =
    urlSearch.length > 0 ||
    urlCategory.length > 0 ||
    urlDistrict.length > 0 ||
    urlSort !== "harvest-soonest"

  const clearAllFilters = () => {
    setSearchInput("")
    setStatus("loading")
    router.push("/batches")
  }

  return (
    <section className="section-spacing">
      <div className="section-container space-y-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Direct from verified farmers
            </p>
            <h1 className="mt-1 font-heading text-3xl tracking-tight sm:text-4xl">
              Open Harvest Batches
            </h1>
          </div>
          {status === "success" ? (
            <p className="text-sm text-muted-foreground">
              {total} {total === 1 ? "harvest batch" : "harvest batches"} found
            </p>
          ) : null}
        </div>

        {/* Filter & Sort Bar */}
        <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr_auto]">
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value)
                setStatus("loading")
              }}
              placeholder="Search batch or crop name…"
              aria-label="Search batches by title or crop name"
              className="h-10 pl-9"
            />
          </div>

          <Select
            value={urlCategory || "all"}
            onValueChange={(value) => {
              const nextCat = value === "all" || !value ? "" : value
              setStatus("loading")
              pushUrlParams({ category: nextCat, page: 1 })
            }}
          >
            <SelectTrigger
              aria-label="Filter by crop category"
              className="h-10 w-full"
            >
              <SelectValue placeholder="All Categories">
                {urlCategory || "All Categories"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CROP_CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={urlDistrict || "all"}
            onValueChange={(value) => {
              const nextDistrict = value === "all" || !value ? "" : value
              setStatus("loading")
              pushUrlParams({ district: nextDistrict, page: 1 })
            }}
          >
            <SelectTrigger
              aria-label="Filter by district"
              className="h-10 w-full"
            >
              <SelectValue placeholder="All Districts">
                {urlDistrict || "All Districts"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Districts</SelectItem>
              {DISTRICTS.map((district) => (
                <SelectItem key={district} value={district}>
                  {district}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={urlSort}
            onValueChange={(value) => {
              if (
                value === "harvest-soonest" ||
                value === "price-asc" ||
                value === "price-desc"
              ) {
                setStatus("loading")
                pushUrlParams({ sort: value, page: 1 })
              }
            }}
          >
            <SelectTrigger aria-label="Sort batches" className="h-10 w-full">
              <SelectValue>
                {SORT_OPTIONS.find((opt) => opt.value === urlSort)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="outline"
              onClick={clearAllFilters}
              className="h-10"
            >
              <X aria-hidden className="size-4" />
              Clear
            </Button>
          ) : null}
        </div>

        {/* Content */}
        {status === "loading" ? (
          <div
            aria-hidden
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: PAGE_LIMIT }).map((_, index) => (
              <BatchCardSkeleton key={index} />
            ))}
          </div>
        ) : status === "error" ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert aria-hidden className="size-6" />
            </span>
            <h2 className="mt-4 font-heading text-xl">
              Couldn&apos;t load harvest batches
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Something went wrong while fetching open batches. Please try
              again.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-5"
              onClick={() => {
                setStatus("loading")
                setRefreshKey((k) => k + 1)
              }}
            >
              <RefreshCw aria-hidden className="size-4" />
              Retry
            </Button>
          </div>
        ) : batches.length === 0 ? (
          <EmptyState
            icon={Wheat}
            title={
              hasActiveFilters
                ? "No batches match your filters"
                : "No open harvest batches yet"
            }
            description={
              hasActiveFilters
                ? "Try clearing your search or choosing another category or district."
                : "Verified farmer groups will publish upcoming harvests here soon."
            }
            action={
              hasActiveFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearAllFilters}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <BatchGrid batches={batches} />
        )}

        {/* Pagination (9 per page, Previous/Next + page numbers) */}
        {status === "success" && batches.length > 0 && totalPages > 1 ? (
          <nav
            aria-label="Batches pagination"
            className="flex flex-wrap items-center justify-center gap-2 pt-2"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={urlPage <= 1}
              onClick={() => {
                setStatus("loading")
                pushUrlParams({ page: Math.max(1, urlPage - 1) })
              }}
            >
              <ChevronLeft aria-hidden className="size-4" />
              Previous
            </Button>

            {buildPageNumbers(urlPage, totalPages).map((pageNumber) => (
              <Button
                key={pageNumber}
                type="button"
                size="sm"
                variant={pageNumber === urlPage ? "default" : "outline"}
                aria-current={pageNumber === urlPage ? "page" : undefined}
                onClick={() => {
                  if (pageNumber === urlPage) return
                  setStatus("loading")
                  pushUrlParams({ page: pageNumber })
                }}
              >
                {pageNumber}
              </Button>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={urlPage >= totalPages}
              onClick={() => {
                setStatus("loading")
                pushUrlParams({ page: urlPage + 1 })
              }}
            >
              Next
              <ChevronRight aria-hidden className="size-4" />
            </Button>
          </nav>
        ) : null}
      </div>
    </section>
  )
}
