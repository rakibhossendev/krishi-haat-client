"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

export function GoBackButton() {
  const router = useRouter()

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={() => router.back()}
      className="gap-2 rounded-full px-6"
    >
      <ArrowLeft aria-hidden className="size-4" />
      Go Back
    </Button>
  )
}
