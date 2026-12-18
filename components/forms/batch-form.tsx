"use client"

import { useEffect, useState, type ChangeEvent } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import {
  AlertTriangle,
  CircleAlert,
  ImagePlus,
  Loader2,
  RefreshCw,
  Sparkles,
  Sprout,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui-mod/EmptyState"
import { FormField, inputClasses } from "@/components/forms/form-field"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { authClient } from "@/lib/auth-client"
import { API_PATHS, DISTRICTS } from "@/lib/constants"
import {
  createBatchSchema,
  validateBatchImageFile,
  type CreateBatchValues,
} from "@/lib/schemas/batch"
import type { Batch } from "@/types/batch"
import type { Crop } from "@/types/crop"

type CropsLoadStatus = "loading" | "success" | "error"

function getTomorrowDateInputMin(): string {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const year = tomorrow.getFullYear()
  const month = String(tomorrow.getMonth() + 1).padStart(2, "0")
  const day = String(tomorrow.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function BatchFormSkeleton() {
  return (
    <div className="space-y-6 rounded-2xl border border-border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-11 w-44" />
    </div>
  )
}

/**
 * Operator "Add a Batch" form: loads active crops from `GET /api/crops`,
 * displays read-only operator session identity, validates fields with Zod,
 * previews the selected image, and submits `multipart/form-data` to `POST /api/batches`.
 */
export function BatchForm() {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()

  const [crops, setCrops] = useState<Crop[]>([])
  const [cropsStatus, setCropsStatus] = useState<CropsLoadStatus>("loading")
  const [cropsError, setCropsError] = useState<string | null>(null)
  const [cropsRefreshKey, setCropsRefreshKey] = useState(0)

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [fileInputKey, setFileInputKey] = useState(0)

  const [aiLanguage, setAiLanguage] = useState<"en" | "bn">("en")
  const [isGeneratingAi, setIsGeneratingAi] = useState(false)

  const isVerified = Boolean(session?.user?.isVerified)
  const operatorName = session?.user?.name ?? ""
  const operatorEmail = session?.user?.email ?? ""
  const farmName = session?.user?.farmName ?? ""

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateBatchValues>({
    resolver: zodResolver(createBatchSchema),
    defaultValues: {
      cropId: "",
      title: "",
      description: "",
      district: "",
      harvestDate: "",
      totalKg: undefined,
      pricePerKg: undefined,
      minOrderKg: undefined,
      deliveryCharge: 0,
    },
  })

  useEffect(() => {
    const controller = new AbortController()

    api
      .get<Crop[]>(API_PATHS.crops, { signal: controller.signal })
      .then((data) => {
        setCrops(Array.isArray(data) ? data : [])
        setCropsError(null)
        setCropsStatus("success")
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        const message =
          cause instanceof ApiError
            ? cause.message
            : "Could not load active crops. Please try again."
        setCropsError(message)
        setCropsStatus("error")
      })

    return () => controller.abort()
  }, [cropsRefreshKey])

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl)
      }
    }
  }, [imagePreviewUrl])

  const clearSelectedImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl)
    }
    setImageFile(null)
    setImagePreviewUrl(null)
    setImageError(null)
    setFileInputKey((key) => key + 1)
  }

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    if (!file) {
      clearSelectedImage()
      return
    }

    const validationError = validateBatchImageFile(file)
    if (validationError) {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl)
      }
      setImageFile(null)
      setImagePreviewUrl(null)
      setImageError(validationError)
      return
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl)
    }
    setImageFile(file)
    setImagePreviewUrl(URL.createObjectURL(file))
    setImageError(null)
  }

  async function handleGenerateDescription() {
    if (!isVerified || isGeneratingAi || isSubmitting) return

    const values = getValues()
    if (!values.cropId) {
      toast.error("Please select a crop first before generating a description.")
      return
    }

    setIsGeneratingAi(true)
    try {
      const data = await api.post<{ description: string }>(
        `${API_PATHS.ai}/batch-description`,
        {
          cropId: values.cropId,
          title: values.title || undefined,
          district: values.district || undefined,
          harvestDate: values.harvestDate || undefined,
          totalKg:
            typeof values.totalKg === "number" &&
            Number.isFinite(values.totalKg)
              ? values.totalKg
              : undefined,
          pricePerKg:
            typeof values.pricePerKg === "number" &&
            Number.isFinite(values.pricePerKg)
              ? values.pricePerKg
              : undefined,
          language: aiLanguage,
        }
      )

      setValue("description", data.description, {
        shouldValidate: true,
        shouldDirty: true,
      })
      toast.success(
        "AI description generated. Review and edit it before publishing."
      )
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Could not generate description. You can still write it manually."
      toast.error(message)
    } finally {
      setIsGeneratingAi(false)
    }
  }

  const onSubmit = async (values: CreateBatchValues) => {
    if (!isVerified) {
      toast.error(
        "Your account is waiting for admin verification. You can create batches after you are verified."
      )
      return
    }

    const fileError = validateBatchImageFile(imageFile)
    if (fileError || !imageFile) {
      setImageError(fileError ?? "Batch image is required")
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
    formData.append("image", imageFile)

    try {
      await api.post<Batch>(API_PATHS.batches, formData)
      toast.success("Harvest batch created successfully!")
      reset({
        cropId: "",
        title: "",
        description: "",
        district: "",
        harvestDate: "",
        totalKg: undefined,
        pricePerKg: undefined,
        minOrderKg: undefined,
        deliveryCharge: 0,
      })
      clearSelectedImage()
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 401) {
        router.replace(
          `/login?redirect=${encodeURIComponent("/dashboard/operator/add-batch")}`
        )
        return
      }

      const message =
        cause instanceof ApiError
          ? cause.message
          : "Could not create harvest batch. Please try again."
      toast.error(message)
    }
  }

  if (isSessionPending || cropsStatus === "loading") {
    return <BatchFormSkeleton />
  }

  if (cropsStatus === "error") {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <CircleAlert aria-hidden className="size-6" />
        </span>
        <h2 className="mt-4 font-heading text-xl">Couldn&apos;t load crops</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {cropsError ?? "Failed to fetch active crops."}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => {
            setCropsStatus("loading")
            setCropsRefreshKey((key) => key + 1)
          }}
        >
          <RefreshCw aria-hidden className="size-4" />
          Retry
        </Button>
      </div>
    )
  }

  if (crops.length === 0) {
    return (
      <EmptyState
        icon={Sprout}
        title="No active crops available"
        description="An administrator must add and activate at least one crop before you can publish a harvest batch."
      />
    )
  }

  const isFormDisabled = !isVerified || isSubmitting
  const minHarvestDate = getTomorrowDateInputMin()

  return (
    <div className="space-y-6">
      {!isVerified ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-medium">Account verification pending</p>
            <p className="mt-0.5 text-amber-800/90 dark:text-amber-300/90">
              Your account is waiting for admin verification. You can create
              batches after you are verified.
            </p>
          </div>
        </div>
      ) : null}

      <section
        aria-label="Operator details"
        className="rounded-2xl border border-border bg-card p-5"
      >
        <h2 className="text-sm font-medium text-muted-foreground">
          Publishing as (from your verified account)
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Operator Name</p>
            <p className="mt-0.5 text-sm font-medium">{operatorName || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Operator Email</p>
            <p className="mt-0.5 text-sm font-medium">{operatorEmail || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Farm / Group Name</p>
            <p className="mt-0.5 text-sm font-medium">{farmName || "—"}</p>
          </div>
        </div>
      </section>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 rounded-2xl border border-border bg-card p-6"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Crop"
            htmlFor="cropId"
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
                    disabled={isFormDisabled}
                    onValueChange={(value) => field.onChange(value ?? "")}
                  >
                    <SelectTrigger
                      id="cropId"
                      aria-invalid={Boolean(errors.cropId)}
                      className="h-10 w-full"
                    >
                      <SelectValue placeholder="Select an active crop">
                        {selectedCrop
                          ? `${selectedCrop.name} (${selectedCrop.category})`
                          : undefined}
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
            htmlFor="district"
            error={errors.district?.message}
          >
            <Controller
              control={control}
              name="district"
              render={({ field }) => (
                <Select
                  value={field.value || null}
                  disabled={isFormDisabled}
                  onValueChange={(value) => field.onChange(value ?? "")}
                >
                  <SelectTrigger
                    id="district"
                    aria-invalid={Boolean(errors.district)}
                    className="h-10 w-full"
                  >
                    <SelectValue placeholder="Select growing district" />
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

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Batch Title"
            htmlFor="title"
            error={errors.title?.message}
          >
            <input
              id="title"
              type="text"
              disabled={isFormDisabled}
              placeholder="e.g. Rajshahi Himsagar Mango — Early June Harvest"
              aria-invalid={Boolean(errors.title)}
              className={inputClasses}
              {...register("title")}
            />
          </FormField>

          <FormField
            label="Harvest Date"
            htmlFor="harvestDate"
            error={errors.harvestDate?.message}
          >
            <input
              id="harvestDate"
              type="date"
              min={minHarvestDate}
              disabled={isFormDisabled}
              aria-invalid={Boolean(errors.harvestDate)}
              className={inputClasses}
              {...register("harvestDate")}
            />
          </FormField>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              Need help writing? Generate a draft with Gemini AI and edit before
              saving.
            </span>
            <div className="flex items-center gap-2">
              <select
                aria-label="AI description language"
                value={aiLanguage}
                onChange={(e) =>
                  setAiLanguage(e.target.value === "bn" ? "bn" : "en")
                }
                disabled={isFormDisabled || isGeneratingAi}
                className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
              >
                <option value="en">English</option>
                <option value="bn">বাংলা (Bengali)</option>
              </select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleGenerateDescription()}
                disabled={isFormDisabled || isGeneratingAi}
                className="h-8 gap-1.5 text-xs"
              >
                {isGeneratingAi ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Sparkles className="size-3.5 text-primary" />
                )}
                <span>
                  {isGeneratingAi ? "Generating…" : "Generate with AI"}
                </span>
              </Button>
            </div>
          </div>
          <FormField
            label="Description"
            htmlFor="description"
            error={errors.description?.message}
          >
            <textarea
              id="description"
              rows={4}
              disabled={isFormDisabled}
              placeholder="Describe harvest quality, orchard location, sorting, and packaging details…"
              aria-invalid={Boolean(errors.description)}
              className={inputClasses}
              {...register("description")}
            />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <FormField
            label="Total Quantity (kg)"
            htmlFor="totalKg"
            error={errors.totalKg?.message}
          >
            <input
              id="totalKg"
              type="number"
              min="0.01"
              step="any"
              disabled={isFormDisabled}
              placeholder="500"
              aria-invalid={Boolean(errors.totalKg)}
              className={inputClasses}
              {...register("totalKg", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Price per kg (BDT)"
            htmlFor="pricePerKg"
            error={errors.pricePerKg?.message}
          >
            <input
              id="pricePerKg"
              type="number"
              min="0.01"
              step="any"
              disabled={isFormDisabled}
              placeholder="120"
              aria-invalid={Boolean(errors.pricePerKg)}
              className={inputClasses}
              {...register("pricePerKg", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Minimum Order (kg)"
            htmlFor="minOrderKg"
            error={errors.minOrderKg?.message}
          >
            <input
              id="minOrderKg"
              type="number"
              min="0.01"
              step="any"
              disabled={isFormDisabled}
              placeholder="5"
              aria-invalid={Boolean(errors.minOrderKg)}
              className={inputClasses}
              {...register("minOrderKg", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Delivery Charge (BDT)"
            htmlFor="deliveryCharge"
            error={errors.deliveryCharge?.message}
            hint="0 allowed for free delivery"
          >
            <input
              id="deliveryCharge"
              type="number"
              min="0"
              step="any"
              disabled={isFormDisabled}
              placeholder="80"
              aria-invalid={Boolean(errors.deliveryCharge)}
              className={inputClasses}
              {...register("deliveryCharge", { valueAsNumber: true })}
            />
          </FormField>
        </div>

        <FormField
          label="Batch Image"
          htmlFor="batchImage"
          error={imageError ?? undefined}
          hint="JPEG, PNG, WebP, or GIF up to 5 MB"
        >
          <div className="space-y-3">
            <label
              htmlFor="batchImage"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              <ImagePlus aria-hidden className="size-5 text-primary" />
              <span>
                {imageFile
                  ? imageFile.name
                  : "Choose a harvest photo to upload"}
              </span>
              <input
                key={fileInputKey}
                id="batchImage"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={isFormDisabled}
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>

            {imagePreviewUrl ? (
              <div className="relative inline-block overflow-hidden rounded-xl border border-border bg-muted">
                {/* Preview uses local object URL before upload */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreviewUrl}
                  alt="Selected harvest batch preview"
                  className="h-44 w-72 object-cover"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  disabled={isFormDisabled}
                  aria-label="Remove selected image"
                  onClick={clearSelectedImage}
                  className="absolute top-2 right-2 size-7 rounded-full"
                >
                  <X aria-hidden className="size-4" />
                </Button>
              </div>
            ) : null}
          </div>
        </FormField>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="submit" disabled={isFormDisabled}>
            {isSubmitting ? (
              <>
                <Loader2 aria-hidden className="size-4 animate-spin" />
                Creating Batch…
              </>
            ) : (
              "Publish Harvest Batch"
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
