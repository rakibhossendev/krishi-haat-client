import { NextResponse, type NextRequest } from "next/server"

import { auth } from "@/lib/auth"

type AppRole = "user" | "operator" | "admin"

const AUTH_ROUTES = new Set(["/login", "/register"])

function resolveSafeRole(rawRole: unknown): AppRole {
  if (rawRole === "admin" || rawRole === "operator") {
    return rawRole
  }
  return "user"
}

function forwardWithPathname(request: NextRequest, pathname: string) {
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-krishihaat-pathname", pathname)
  return NextResponse.next({
    request: { headers: requestHeaders },
  })
}

function hasSessionCookie(request: NextRequest): boolean {
  return Boolean(
    request.cookies.get("better-auth.session_token")?.value ||
    request.cookies.get("__Secure-better-auth.session_token")?.value
  )
}

function getSafeRedirectPath(rawRedirect: string | null): string | null {
  if (!rawRedirect) return null
  if (!rawRedirect.startsWith("/") || rawRedirect.startsWith("//")) {
    return null
  }
  const pathname = rawRedirect.split("?")[0]
  if (AUTH_ROUTES.has(pathname)) {
    return null
  }
  return rawRedirect
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const isAuthRoute = AUTH_ROUTES.has(pathname)
  const isDashboardRoute =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/")

  if (!isAuthRoute && !isDashboardRoute) {
    return NextResponse.next()
  }

  // Fast path when no BetterAuth session cookie is present
  if (!hasSessionCookie(request)) {
    if (isDashboardRoute) {
      const loginUrl = new URL("/login", request.url)
      loginUrl.searchParams.set("redirect", `${pathname}${search}`)
      return NextResponse.redirect(loginUrl)
    }
    return NextResponse.next()
  }

  let session: Awaited<ReturnType<typeof auth.api.getSession>> = null
  try {
    session = await auth.api.getSession({
      headers: request.headers,
    })
  } catch {
    session = null
  }

  if (!session?.user) {
    if (isDashboardRoute) {
      const loginUrl = new URL("/login", request.url)
      loginUrl.searchParams.set("redirect", `${pathname}${search}`)
      return NextResponse.redirect(loginUrl)
    }
    return NextResponse.next()
  }

  const role = resolveSafeRole(session.user.role)
  const ownDashboard = `/dashboard/${role}`

  // Logged-in users visiting /login or /register are redirected to their destination or dashboard
  if (isAuthRoute) {
    const requestedRedirect = getSafeRedirectPath(
      request.nextUrl.searchParams.get("redirect")
    )
    const target = requestedRedirect ?? ownDashboard
    return NextResponse.redirect(new URL(target, request.url))
  }

  // Bare /dashboard -> /dashboard/<role>
  if (pathname === "/dashboard") {
    return NextResponse.redirect(new URL(ownDashboard, request.url))
  }

  // Pass pathname to dashboard layout so unauthorized roles render HTTP 403 forbidden()
  return forwardWithPathname(request, pathname)
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
}
