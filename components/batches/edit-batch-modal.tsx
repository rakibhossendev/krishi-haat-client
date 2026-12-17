"use client"

import { useEffect, useState, type ChangeEvent } from "react"
import { useRouter } from "next/navigation"
import { Dialog } from "@base-ui/react/dialog"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { ImagePlus, Loader2, X } from "lucide-react"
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
  createBatchSchema,
  validateBatchImageFile,
  type CreateBatchValues,
} from "@/lib/schemas/batch"
import type { Crop } from "@/types/crop"
import type { OperatorBatchSummary } from "@/types/batch"

function toDateInputValue(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ""
  return date.toISOString().slice(0, 10)
}

function getTomorrowDateInputMin(): string {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return tomorrow.toISOString().slice(0, 10)
}

interface EditBatchModalProps {
  batch: OperatorBatchSummary | null
  crops: Crop[]
  onOpenChange: (open: boolean) => void
  onUpdated: (updated: OperatorBatchSummary) => void
}

/**
 * Pre-filled modal for editing an `open` harvest batch. Enforces `totalKg >= soldKg`
 * and submits `PATCH /api/batches/:batchId` via `FormData` (image optional).
 */
export function EditBatchModal({
  batch,
  crops,
  onOpenChange,
  onUpdated,
}: EditBatchModalProps) {
  const router = useRouter()

  const [newImageFile, setNewImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    batch?.image ?? null
  )
  const [imageError, setImageError] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateBatchValues>({
    resolver: zodResolver(createBatchSchema),
    defaultValues: batch
      ? {
          cropId: batch.cropId,
          title: batch.title,
          description: batch.description,
          district: batch.district,
          harvestDate: toDateInputValue(batch.harvestDate),
          totalKg: batch.totalKg,
          pricePerKg: batch.pricePerKg,
          minOrderKg: batch.minOrderKg,
          deliveryCharge: batch.deliveryCharge,
        }
      : undefined,
  })

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    if (!file) return

    const validationError = validateBatchImageFile(file)
    if (validationError) {
      setImageError(validationError)
      return
    }

    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl)
    }
    setNewImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setImageError(null)
  }

  const onSubmit = async (values: CreateBatchValues) => {
    if (!batch) return

    if (values.totalKg < batch.soldKg) {
      setError("totalKg", {
        type: "manual",
        message: `Total kg cannot be less than sold quantity (${batch.soldKg} kg)`,
      })
      return
    }

    const formData = new FormData()
    formData.append("cropId", values.cropId)
    formData.append("title", values.title)
    formData.append("description", values.description)
    formData.append("district", values.district)
    formData.append("harvestDate", values.harvestDate)
    formData.append("totalKg", String(values.totalKg))
    formData.append("pricePerKg", String(values.pricePerKg))
    formData.append("minOrderKg", String(values.minOrderKg))
    formData.append("deliveryCharge", String(values.deliveryCharge))
    if (newImageFile) {
      formData.append("image", newImageFile)
    }

    try {
      const updated = await api.patch<OperatorBatchSummary>(
        `${API_PATHS.batches}/${batch._id}`,
        formData
      )
      toast.success("Harvest batch updated successfully")
      onUpdated(updated)
      onOpenChange(false)
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 401) {
        onOpenChange(false)
        router.replace(
          `/login?redirect=${encodeURIComponent("/dashboard/operator/my-batches")}`
        )
        return
      }
      const message =
        cause instanceof ApiError
          ? cause.message
          : "Could not update harvest batch."
      toast.error(message)
    }
  }

  return (
    <Dialog.Root
      open={Boolean(batch)}
      onOpenChange={(nextOpen) => {
        if (!isSubmitting) onOpenChange(nextOpen)
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl outline-none">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="font-heading text-xl font-semibold tracking-tight">
                Edit Harvest Batch
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {batch
                  ? `Already sold: ${batch.soldKg} kg. Total kg cannot go below ${batch.soldKg} kg.`
                  : null}
              </Dialog.Description>
            </div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              disabled={isSubmitting}
              aria-label="Close edit dialog"
              onClick={() => onOpenChange(false)}
            >
              <X aria-hidden className="size-4" />
            </Button>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-5 space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Crop"
                htmlFor="edit-cropId"
                error={errors.cropId?.message}
              >
                <Controller
                  control={control}
                  name="cropId"
                  render={({ field }) => {
                    const selectedCrop = crops.find(
                      (crop) => crop._id === field.value
                    )
                    return (
                      <Select
                        value={field.value || null}
                        disabled={isSubmitting}
                        onValueChange={(value) => field.onChange(value ?? "")}
                      >
                        <SelectTrigger
                          id="edit-cropId"
                          aria-invalid={Boolean(errors.cropId)}
                          className="h-10 w-full"
                        >
                          <SelectValue placeholder="Select an active crop">
                            {selectedCrop
                              ? `${selectedCrop.name} (${selectedCrop.category})`
                              : batch?.cropName}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {crops.map((crop) => (
                            <SelectItem key={crop._id} value={crop._id}>
                              {crop.name} ({crop.category})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )
                  }}
                />
              </FormField>

              <FormField
                label="District"
                htmlFor="edit-district"
                error={errors.district?.message}
              >
                <Controller
                  control={control}
                  name="district"
                  render={({ field }) => (
                    <Select
                      value={field.value || null}
                      disabled={isSubmitting}
                      onValueChange={(value) => field.onChange(value ?? "")}
                    >
                      <SelectTrigger
                        id="edit-district"
                        aria-invalid={Boolean(errors.district)}
                        className="h-10 w-full"
                      >
                        <SelectValue placeholder="Select district" />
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

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Batch Title"
                htmlFor="edit-title"
                error={errors.title?.message}
              >
                <input
                  id="edit-title"
                  type="text"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.title)}
                  className={inputClasses}
                  {...register("title")}
                />
              </FormField>

              <FormField
                label="Harvest Date"
                htmlFor="edit-harvestDate"
                error={errors.harvestDate?.message}
              >
                <input
                  id="edit-harvestDate"
                  type="date"
                  min={getTomorrowDateInputMin()}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.harvestDate)}
                  className={inputClasses}
                  {...register("harvestDate")}
                />
              </FormField>
            </div>

            <FormField
              label="Description"
              htmlFor="edit-description"
              error={errors.description?.message}
            >
              <textarea
                id="edit-description"
                rows={3}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.description)}
                className={inputClasses}
                {...register("description")}
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <FormField
                label="Total kg"
                htmlFor="edit-totalKg"
                error={errors.totalKg?.message}
              >
                <input
                  id="edit-totalKg"
                  type="number"
                  step="any"
                  min={batch?.soldKg ?? 0.01}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.totalKg)}
                  className={inputClasses}
                  {...register("totalKg", { valueAsNumber: true })}
                />
              </FormField>

              <FormField
                label="Price / kg (BDT)"
                htmlFor="edit-pricePerKg"
                error={errors.pricePerKg?.message}
              >
                <input
                  id="edit-pricePerKg"
                  type="number"
                  step="any"
                  min="0.01"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.pricePerKg)}
                  className={inputClasses}
                  {...register("pricePerKg", { valueAsNumber: true })}
                />
              </FormField>

              <FormField
                label="Min Order (kg)"
                htmlFor="edit-minOrderKg"
                error={errors.minOrderKg?.message}
              >
                <input
                  id="edit-minOrderKg"
                  type="number"
                  step="any"
                  min="0.01"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.minOrderKg)}
                  className={inputClasses}
                  {...register("minOrderKg", { valueAsNumber: true })}
                />
              </FormField>

              <FormField
                label="Delivery (BDT)"
                htmlFor="edit-deliveryCharge"
                error={errors.deliveryCharge?.message}
              >
                <input
                  id="edit-deliveryCharge"
                  type="number"
                  step="any"
                  min="0"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.deliveryCharge)}
                  className={inputClasses}
                  {...register("deliveryCharge", { valueAsNumber: true })}
                />
              </FormField>
            </div>

            <FormField
              label="Batch Image (optional replacement)"
              htmlFor="edit-batchImage"
              error={imageError ?? undefined}
            >
              <div className="flex flex-wrap items-center gap-4">
                {previewUrl ? (
                  // Preview uses existing ImageBB URL or local object URL
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="Batch preview"
                    className="size-20 rounded-xl border border-border object-cover"
                  />
                ) : null}
                <label
                  htmlFor="edit-batchImage"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium hover:bg-muted"
                >
                  <ImagePlus aria-hidden className="size-4 text-primary" />
                  <span>
                    {newImageFile ? newImageFile.name : "Replace image"}
                  </span>
                  <input
                    id="edit-batchImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={isSubmitting}
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </FormField>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 aria-hidden className="size-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
