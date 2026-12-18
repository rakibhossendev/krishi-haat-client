"use client"

import { useCallback, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { clearAuthToken } from "@/lib/api/get-auth-token"
import { authClient } from "@/lib/auth-client"

/**
 * Signs out of BetterAuth, clears the in-memory JWT cache, replaces history
 * with `/login`, and refreshes router state so stale dashboard data is cleared.
 */
export function useSignOut() {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const inFlightRef = useRef(false)

  const signOut = useCallback(async () => {
    if (inFlightRef.current) return
    inFlightRef.current = true
    setIsSigningOut(true)

    try {
      const { error } = await authClient.signOut()
      if (error) {
        toast.error(error.message ?? "Could not sign out. Please try again.")
        return
      }
      clearAuthToken()
      toast.success("Signed out successfully")
      router.replace("/login")
      router.refresh()
    } catch {
      toast.error("Could not sign out. Please try again.")
    } finally {
      inFlightRef.current = false
      setIsSigningOut(false)
    }
  }, [router])

  return { signOut, isSigningOut }
}
