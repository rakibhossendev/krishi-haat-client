"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Menu, X } from "lucide-react"

import { BrandLogo } from "@/components/layout/BrandLogo"
import {
  UserMenu,
  resolveRole,
  userInitials,
} from "@/components/layout/UserMenu"
import { useSignOut } from "@/hooks/use-sign-out"
import { authClient } from "@/lib/auth-client"
import { ROLE_LABELS } from "@/lib/constants"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
] as const

function isActivePath(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href)
}

function navLinkClasses(isActive: boolean): string {
  return cn(
    "relative text-sm font-medium transition-colors",
    isActive ? "text-primary" : "text-foreground/80 hover:text-primary",
    isActive &&
      "after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-primary"
  )
}

export function Navbar() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { data: session, isPending } = authClient.useSession()
  const { signOut, isSigningOut } = useSignOut()

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="section-container flex h-16 items-center justify-between gap-4">
        <BrandLogo />

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = isActivePath(pathname, link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={navLinkClasses(isActive)}
                aria-current={isActive ? "page" : undefined}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div
              aria-hidden="true"
              className="size-9 animate-pulse rounded-full bg-muted"
            />
          ) : session?.user ? (
            <UserMenu user={session.user} />
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="flex size-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted md:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            <X aria-hidden className="size-5" />
          ) : (
            <Menu aria-hidden className="size-5" />
          )}
        </button>
      </div>

      {isMenuOpen ? (
        <div
          id="mobile-menu"
          className="border-t border-border bg-background md:hidden"
        >
          <nav
            aria-label="Mobile"
            className="section-container flex flex-col gap-1 py-4"
          >
            {NAV_LINKS.map((link) => {
              const isActive = isActivePath(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-secondary text-secondary-foreground"
                      : "text-foreground hover:bg-muted"
                  )}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              )
            })}
            <div className="mt-3 flex flex-col gap-3 border-t border-border pt-4">
              {isPending ? (
                <div
                  aria-hidden="true"
                  className="h-16 animate-pulse rounded-xl bg-muted"
                />
              ) : session?.user ? (
                <>
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground"
                    >
                      {userInitials(session.user.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {session.user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {ROLE_LABELS[resolveRole(session.user.role)]}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Link
                      href={`/dashboard/${resolveRole(session.user.role)}`}
                      className="inline-flex flex-1 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      disabled={isSigningOut}
                      className="inline-flex flex-1 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent disabled:opacity-50"
                      onClick={() => {
                        setIsMenuOpen(false)
                        void signOut()
                      }}
                    >
                      {isSigningOut ? "Signing out…" : "Log out"}
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex gap-3">
                  <Link
                    href="/login"
                    className="inline-flex flex-1 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    className="inline-flex flex-1 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
