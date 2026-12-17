"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"

/** Signs out of BetterAuth, confirms with a toast and returns to the home page. */
export function useSignOut() {
  const router = useRouter()

  return useCallback(async () => {
    await authClient.signOut()
    toast.success("Signed out successfully")
    router.push("/")
  }, [router])
}
