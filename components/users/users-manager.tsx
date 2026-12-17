"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { CircleAlert, RefreshCw, Search, Users } from "lucide-react"
import { toast } from "sonner"

import { useDebounce } from "@/hooks/use-debounce"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { API_PATHS } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui-mod/EmptyState"
import type { PaginationMeta } from "@/types/api"
import type { UserSummary } from "@/types/user"

import { UsersPagination } from "./users-pagination"
import { UsersTable } from "./users-table"

type LoadStatus = "loading" | "success" | "error"
type RoleFilter = "all" | "admin" | "operator" | "user"

const PAGE_SIZE = 10
const SEARCH_DEBOUNCE_MS = 400

const ROLE_FILTERS: ReadonlyArray<{ value: RoleFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "user", label: "Users" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
]

function UsersTableSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="space-y-3" aria-hidden>
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    </div>
  )
}

/**
 * Admin Manage Users surface: debounced name/email search, role filters and
 * server-driven pagination against `GET /api/users`. The backend stays the
 * source of truth — a 401 returns to login, a 403 renders an access-denied
 * state, and stale responses are dropped so fast typing never shows old data.
 */
export function UsersManager() {
  const router = useRouter()

  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS)
  const [role, setRole] = useState<RoleFilter>("all")
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [users, setUsers] = useState<UserSummary[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [status, setStatus] = useState<LoadStatus>("loading")
  const [error, setError] = useState<ApiError | null>(null)

  const requestIdRef = useRef(0)

  useEffect(() => {
    // Wait for the debounce to settle so a keystroke never triggers a
    // request against a half-typed search term.
    if (search !== debouncedSearch) return

    const requestId = ++requestIdRef.current
    const controller = new AbortController()

    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    })
    if (debouncedSearch) params.set("search", debouncedSearch)
    if (role !== "all") params.set("role", role)

    api
      .getWithMeta<UserSummary[]>(`${API_PATHS.users}?${params.toString()}`, {
        signal: controller.signal,
      })
      .then((result) => {
        if (requestId !== requestIdRef.current) return
        setUsers(result.data ?? [])
        setPagination(result.pagination ?? null)
        setError(null)
        setStatus("success")
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return
        }

        if (cause instanceof ApiError && cause.status === 401) {
          // Session expired — reuse the shell's login redirect pattern.
          router.replace(
            `/login?redirect=${encodeURIComponent("/dashboard/admin/users")}`
          )
          return
        }

        const apiError =
          cause instanceof ApiError
            ? cause
            : new ApiError("Something went wrong while loading users.", 0)
        setError(apiError)
        setStatus("error")
        if (apiError.status !== 403) {
          toast.error(apiError.message)
        }
      })

    return () => controller.abort()
  }, [search, debouncedSearch, role, page, refreshKey, router])

  const hasActiveFilters = debouncedSearch.length > 0 || role !== "all"

  // Every interaction below changes the query and flips to `loading` here in
  // the event handler — the effect only ever resolves requests, so no
  // setState is called synchronously inside it.
  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
    setStatus("loading")
  }

  const handleRoleChange = (value: RoleFilter) => {
    if (value === role) return
    setRole(value)
    setPage(1)
    setStatus("loading")
  }

  const handlePageChange = (nextPage: number) => {
    if (nextPage === page) return
    setPage(nextPage)
    setStatus("loading")
  }

  const handleRetry = () => {
    setStatus("loading")
    setRefreshKey((key) => key + 1)
  }

  const clearFilters = () => {
    setSearch("")
    setRole("all")
    setPage(1)
    setStatus("loading")
    setRefreshKey((key) => key + 1)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl tracking-tight">Manage Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search and review every account on the platform.
        </p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search by name or email…"
            aria-label="Search users by name or email"
            className="pl-9"
          />
        </div>

        <div
          role="group"
          aria-label="Filter users by role"
          className="flex flex-wrap gap-2"
        >
          {ROLE_FILTERS.map((filter) => (
            <Button
              key={filter.value}
              type="button"
              size="sm"
              variant={role === filter.value ? "default" : "outline"}
              aria-pressed={role === filter.value}
              onClick={() => handleRoleChange(filter.value)}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {status === "loading" ? (
        <UsersTableSkeleton />
      ) : status === "error" && error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert aria-hidden className="size-6" />
          </span>

          <h3 className="mt-4 font-heading text-xl">
            {error.status === 403 ? "Access denied" : "Couldn't load users"}
          </h3>

          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {error.status === 403
              ? "Your account doesn't have administrator access to this page."
              : error.message}
          </p>

          {error.status !== 403 ? (
            <Button
              variant="outline"
              className="mt-5"
              type="button"
              onClick={handleRetry}
            >
              <RefreshCw aria-hidden className="size-4" />
              Retry
            </Button>
          ) : null}
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title={
            hasActiveFilters ? "No users match your filters" : "No users yet"
          }
          description={
            hasActiveFilters
              ? "Try a different name or email, or clear the filters to see everyone."
              : "Registered accounts will appear here as soon as they sign up."
          }
          action={
            hasActiveFilters ? (
              <Button type="button" variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <UsersTable users={users} />
        </div>
      )}

      {status === "success" && users.length > 0 && pagination ? (
        <UsersPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={handlePageChange}
        />
      ) : null}
    </div>
  )
}
