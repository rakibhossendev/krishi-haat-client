"use client"

import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { OrderForm } from "@/components/forms/order-form"
import { Button } from "@/components/ui/button"
import type { Batch } from "@/types/batch"

interface OrderModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  batch: Batch
  buyerName: string
  buyerEmail: string
  defaultPhone?: string | null
  defaultDistrict?: string | null
  defaultAddress?: string | null
}

/**
 * Modal dialog opened when a logged-in buyer clicks "Pre-order Now" on
 * `/batches/[id]`, wrapping the reusable `OrderForm`.
 */
export function OrderModal({
  open,
  onOpenChange,
  batch,
  buyerName,
  buyerEmail,
  defaultPhone,
  defaultDistrict,
  defaultAddress,
}: OrderModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100vw-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl outline-none">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="font-heading text-2xl font-semibold tracking-tight">
                Pre-Order This Harvest
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {batch.title} · ৳{batch.pricePerKg}/kg · {batch.availableKg} kg
                available
              </Dialog.Description>
            </div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Close pre-order modal"
              onClick={() => onOpenChange(false)}
            >
              <X aria-hidden className="size-4" />
            </Button>
          </div>

          <OrderForm
            batch={batch}
            buyerName={buyerName}
            buyerEmail={buyerEmail}
            defaultPhone={defaultPhone}
            defaultDistrict={defaultDistrict}
            defaultAddress={defaultAddress}
            embedded
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
