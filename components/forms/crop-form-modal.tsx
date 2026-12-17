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
import { API_PATHS, CROP_CATEGORIES } from "@/lib/constants"
import { cropFormSchema, type CropFormValues } from "@/lib/schemas/crop"
import { validateImageUpload } from "@/lib/schemas/image"
import type { AdminCropSummary } from "@/types/crop"

interface CropFormModalProps {
  open: boolean
  crop: AdminCropSummary | null
  onOpenChange: (open: boolean) => void
  onSaved: (saved: AdminCropSummary, isEdit: boolean) => void
}

/**
 * Add / Edit Crop modal for Admin (`POST /api/crops` or `PATCH /api/crops/:id`).
 */
export function CropFormModal({
  open,
  crop,
  onOpenChange,
  onSaved,
}: CropFormModalProps) {
  const router = useRouter()
  const isEdit = Boolean(crop)

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    crop?.image ?? null
  )
  const [imageError, setImageError] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CropFormValues>({
    resolver: zodResolver(cropFormSchema),
    defaultValues: crop
      ? {
          name: crop.name,
          category: crop.category,
          season: crop.season,
          description: crop.description,
          isActive: crop.isActive,
        }
      : {
          name: "",
          category: "Fruit",
          season: "",
          description: "",
          isActive: true,
        },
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

    const validationError = validateImageUpload(file, "Crop image")
    if (validationError) {
      setImageError(validationError)
      return
    }

    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl)
    }
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setImageError(null)
  }

  const onSubmit = async (values: CropFormValues) => {
    if (!isEdit) {
      const fileError = validateImageUpload(imageFile, "Crop image")
      if (fileError || !imageFile) {
        setImageError(fileError ?? "Crop image is required")
        return
      }
    }

    const formData = new FormData()
    formData.append("name", values.name)
    formData.append("category", values.category)
    formData.append("season", values.season)
    formData.append("description", values.description)
    formData.append("isActive", String(values.isActive))
    if (imageFile) {
      formData.append("image", imageFile)
    }

    try {
      const saved =
        isEdit && crop
          ? await api.patch<AdminCropSummary>(
              `${API_PATHS.crops}/${crop._id}`,
              formData
            )
          : await api.post<AdminCropSummary>(API_PATHS.crops, formData)

      toast.success(
        isEdit ? `${saved.name} updated` : `${saved.name} added to crops`
      )
      onSaved(saved, isEdit)
      onOpenChange(false)
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 401) {
        onOpenChange(false)
        router.replace(
          `/login?redirect=${encodeURIComponent("/dashboard/admin/crops")}`
        )
        return
      }
      const message =
        cause instanceof ApiError ? cause.message : "Could not save crop."
      toast.error(message)
    }
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSubmitting) onOpenChange(nextOpen)
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl outline-none">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="font-heading text-xl font-semibold tracking-tight">
                {isEdit ? "Edit Crop" : "Add New Crop"}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {isEdit
                  ? "Update crop master data. Inactive crops cannot be used for new batches."
                  : "Add a crop to the master catalog so verified operators can list batches for it."}
              </Dialog.Description>
            </div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              disabled={isSubmitting}
              aria-label="Close dialog"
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
            <FormField
              label="Crop Name"
              htmlFor="crop-name"
              error={errors.name?.message}
            >
              <input
                id="crop-name"
                type="text"
                disabled={isSubmitting}
                placeholder="e.g. Himsagar Mango"
                aria-invalid={Boolean(errors.name)}
                className={inputClasses}
                {...register("name")}
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Category"
                htmlFor="crop-category"
                error={errors.category?.message}
              >
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      disabled={isSubmitting}
                      onValueChange={(value) => {
                        if (value) field.onChange(value)
                      }}
                    >
                      <SelectTrigger
                        id="crop-category"
                        aria-invalid={Boolean(errors.category)}
                        className="h-10 w-full"
                      >
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CROP_CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>

              <FormField
                label="Season"
                htmlFor="crop-season"
                error={errors.season?.message}
              >
                <input
                  id="crop-season"
                  type="text"
                  disabled={isSubmitting}
                  placeholder="e.g. May to July"
                  aria-invalid={Boolean(errors.season)}
                  className={inputClasses}
                  {...register("season")}
                />
              </FormField>
            </div>

            <FormField
              label="Description"
              htmlFor="crop-description"
              error={errors.description?.message}
            >
              <textarea
                id="crop-description"
                rows={3}
                disabled={isSubmitting}
                placeholder="Short description of the crop and its origin…"
                aria-invalid={Boolean(errors.description)}
                className={inputClasses}
                {...register("description")}
              />
            </FormField>

            <FormField
              label={
                isEdit ? "Crop Image (optional replacement)" : "Crop Image"
              }
              htmlFor="crop-image"
              error={imageError ?? undefined}
            >
              <div className="flex flex-wrap items-center gap-4">
                {previewUrl ? (
                  // Crop preview uses existing URL or local object URL
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="Crop preview"
                    className="size-16 rounded-xl border border-border object-cover"
                  />
                ) : null}
                <label
                  htmlFor="crop-image"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium hover:bg-muted"
                >
                  <ImagePlus aria-hidden className="size-4 text-primary" />
                  <span>
                    {imageFile
                      ? imageFile.name
                      : isEdit
                        ? "Replace image"
                        : "Upload image"}
                  </span>
                  <input
                    id="crop-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={isSubmitting}
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </FormField>

            <label className="flex items-center gap-2.5 text-sm font-medium">
              <input
                type="checkbox"
                disabled={isSubmitting}
                className="size-4 rounded border-border accent-primary"
                {...register("isActive")}
              />
              <span>Active (available for operators to create batches)</span>
            </label>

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
                ) : isEdit ? (
                  "Save Changes"
                ) : (
                  "Add Crop"
                )}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
