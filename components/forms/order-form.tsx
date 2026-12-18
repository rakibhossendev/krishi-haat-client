"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, useWatch } from "react-hook-form"
import { Loader2, Lock, ShoppingCart } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FormField, inputClasses } from "@/components/forms/form-field"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { API_PATHS, DISTRICTS } from "@/lib/constants"
import {
  buildPreOrderSchema,
  type PreOrderFormValues,
} from "@/lib/schemas/order"
import type { Batch } from "@/types/batch"
import type { PreOrderResponse } from "@/types/order"

interface OrderFormProps {
  batch: Batch
  buyerName: string
  buyerEmail: string
  defaultPhone?: string | null
  defaultDistrict?: string | null
  defaultAddress?: string | null
  embedded?: boolean
}

/**
 * Buyer Pre-Order Form: displays read-only buyer identity, delivery fields,
 * quantity validation, live cost summary (`subtotal + delivery = total`),
 * and initiates SSLCommerz checkout via `POST /api/orders/pre-order`.
 */
export function OrderForm({
  batch,
  buyerName,
  buyerEmail,
  defaultPhone,
  defaultDistrict,
  defaultAddress,
  embedded = false,
}: OrderFormProps) {
  const router = useRouter()
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  )
  const [redirecting, setRedirecting] = useState(false)

  const schema = useMemo(
    () => buildPreOrderSchema(batch.minOrderKg, batch.availableKg),
    [batch.minOrderKg, batch.availableKg]
  )

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PreOrderFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      buyerPhone: defaultPhone ?? "",
      deliveryDistrict: defaultDistrict ?? "",
      deliveryAddress: defaultAddress ?? "",
      quantityKg: batch.minOrderKg,
    },
  })

  const watchedQty = useWatch({ control, name: "quantityKg" })
  const safeQty =
    typeof watchedQty === "number" &&
    Number.isFinite(watchedQty) &&
    watchedQty > 0
      ? Math.floor(watchedQty)
      : 0

  const subtotal = safeQty * batch.pricePerKg
  const totalPayable = subtotal + batch.deliveryCharge
  const isBusy = isSubmitting || redirecting

  const onSubmit = async (values: PreOrderFormValues) => {
    try {
      const result = await api.post<PreOrderResponse>(
        `${API_PATHS.orders}/pre-order`,
        {
          batchId: batch._id,
          quantityKg: values.quantityKg,
          buyerPhone: values.buyerPhone,
          deliveryDistrict: values.deliveryDistrict,
          deliveryAddress: values.deliveryAddress,
          idempotencyKey,
        }
      )

      setRedirecting(true)
      toast.success("Pre-order created! Redirecting to SSLCommerz…")
      window.location.assign(result.gatewayUrl)
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 401) {
        router.replace(
          `/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`
        )
        return
      }
      const message =
        cause instanceof ApiError
          ? cause.message
          : "Could not place pre-order. Please try again."
      toast.error(message)
    }
  }

  return (
    <section
      id="pre-order-section"
      aria-label="Place Pre-Order"
      className={
        embedded
          ? undefined
          : "rounded-2xl border border-border bg-card p-6 shadow-card"
      }
    >
      {!embedded ? (
        <div className="mb-5">
          <h2 className="font-heading text-2xl tracking-tight">
            Pre-Order This Harvest
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter your delivery details and quantity in kilograms. Final payable
            amount is verified by the server before payment.
          </p>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid gap-6 lg:grid-cols-[1.35fr_1fr]"
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Buyer Name" htmlFor="order-buyer-name">
              <input
                id="order-buyer-name"
                type="text"
                value={buyerName}
                disabled
                readOnly
                className={`${inputClasses} cursor-not-allowed opacity-75`}
              />
            </FormField>

            <FormField label="Buyer Email" htmlFor="order-buyer-email">
              <input
                id="order-buyer-email"
                type="email"
                value={buyerEmail}
                disabled
                readOnly
                className={`${inputClasses} cursor-not-allowed opacity-75`}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Contact Phone"
              htmlFor="order-phone"
              error={errors.buyerPhone?.message}
            >
              <input
                id="order-phone"
                type="tel"
                disabled={isBusy}
                placeholder="e.g. 01712345678"
                aria-invalid={Boolean(errors.buyerPhone)}
                className={inputClasses}
                {...register("buyerPhone")}
              />
            </FormField>

            <FormField
              label="Delivery District"
              htmlFor="order-district"
              error={errors.deliveryDistrict?.message}
            >
              <Controller
                control={control}
                name="deliveryDistrict"
                render={({ field }) => (
                  <Select
                    value={field.value || null}
                    disabled={isBusy}
                    onValueChange={(value) => field.onChange(value ?? "")}
                  >
                    <SelectTrigger
                      id="order-district"
                      aria-invalid={Boolean(errors.deliveryDistrict)}
                      className="h-10 w-full"
                    >
                      <SelectValue placeholder="Select delivery district" />
                    </SelectTrigger>
                    <SelectContent>
                      {DISTRICTS.map((district) => (
                        <SelectItem key={district} value={district}>
                          {district}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>

          <FormField
            label="Delivery Address"
            htmlFor="order-address"
            error={errors.deliveryAddress?.message}
          >
            <textarea
              id="order-address"
              rows={2}
              disabled={isBusy}
              placeholder="House, road, area, and landmarks for delivery…"
              aria-invalid={Boolean(errors.deliveryAddress)}
              className={inputClasses}
              {...register("deliveryAddress")}
            />
          </FormField>

          <FormField
            label="Order Quantity (kg)"
            htmlFor="order-qty"
            error={errors.quantityKg?.message}
            hint={`Min ${batch.minOrderKg} kg · Max ${batch.availableKg} kg (whole numbers)`}
          >
            <input
              id="order-qty"
              type="number"
              min={batch.minOrderKg}
              max={batch.availableKg}
              step={1}
              disabled={isBusy}
              aria-invalid={Boolean(errors.quantityKg)}
              className={inputClasses}
              {...register("quantityKg", { valueAsNumber: true })}
            />
          </FormField>
        </div>

        {/* Live Cost Summary */}
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-secondary/40 p-5">
          <div className="space-y-3">
            <h3 className="font-heading text-lg">Order Cost Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {safeQty} kg × ৳{batch.pricePerKg}
                </span>
                <span className="font-medium">
                  ৳{subtotal.toLocaleString("en-BD")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Charge</span>
                <span className="font-medium">
                  {batch.deliveryCharge === 0
                    ? "Free"
                    : `৳${batch.deliveryCharge.toLocaleString("en-BD")}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
                <span>Total Payable</span>
                <span className="font-heading text-xl text-primary">
                  ৳{totalPayable.toLocaleString("en-BD")}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <Button
              type="submit"
              size="lg"
              disabled={isBusy}
              className="w-full rounded-full"
            >
              {isBusy ? (
                <>
                  <Loader2 aria-hidden className="size-4 animate-spin" />
                  {redirecting
                    ? "Redirecting to SSLCommerz…"
                    : "Creating Order…"}
                </>
              ) : (
                <>
                  <ShoppingCart aria-hidden className="size-4" />
                  Proceed to Pay ৳{totalPayable.toLocaleString("en-BD")}
                </>
              )}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Lock aria-hidden className="size-3.5" />
              Secured by SSLCommerz Sandbox Checkout
            </p>
          </div>
        </div>
      </form>
    </section>
  )
}
