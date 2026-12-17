"use client"

import { useEffect, useState, type ChangeEvent } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { CircleAlert, ImagePlus, Loader2, RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusBadge } from "@/components/ui-mod/StatusBadge"
import { FormField, inputClasses } from "@/components/forms/form-field"
import { resolveRole, userInitials } from "@/components/layout/UserMenu"
import { api } from "@/lib/api/api-client"
import { ApiError } from "@/lib/api/api-error"
import { authClient } from "@/lib/auth-client"
import { API_PATHS, DISTRICTS, ROLE_LABELS } from "@/lib/constants"
import { validateImageUpload } from "@/lib/schemas/image"
import { profileSchema, type ProfileFormValues } from "@/lib/schemas/profile"
import type { UserSummary } from "@/types/user"

type LoadStatus = "loading" | "success" | "error"

function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56" />
          </div>
        </div>
      </div>
      <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-36" />
      </div>
    </div>
  )
}

/**
 * Reusable Profile Management form shared across all roles (`user`, `operator`,
 * `admin`). Fetches the current user from `GET /api/users/me`, keeps email and
 * role read-only, shows `farmName` for operators only, and refreshes the
 * BetterAuth session on save so Navbar and Topbar reflect changes immediately.
 */
export function ProfileForm() {
  const router = useRouter()
  const { refetch: refetchSession } = authClient.useSession()

  const [profile, setProfile] = useState<UserSummary | null>(null)
  const [status, setStatus] = useState<LoadStatus>("loading")
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      phone: "",
      district: "",
      address: "",
      farmName: "",
    },
  })

  useEffect(() => {
    const controller = new AbortController()

    api
      .get<UserSummary>(`${API_PATHS.users}/me`, { signal: controller.signal })
      .then((user) => {
        setProfile(user)
        reset({
          name: user.name ?? "",
          phone: user.phone ?? "",
          district: user.district ?? "",
          address: user.address ?? "",
          farmName: user.farmName ?? "",
        })
        setPreviewUrl(user.image ?? null)
        setImageFile(null)
        setImageError(null)
        setError(null)
        setStatus("success")
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        if (cause instanceof ApiError && cause.status === 401) {
          router.replace(
            `/login?redirect=${encodeURIComponent("/dashboard/profile")}`
          )
          return
        }
        const message =
          cause instanceof ApiError
            ? cause.message
            : "Could not load your profile."
        setError(message)
        setStatus("error")
      })

    return () => controller.abort()
  }, [refreshKey, reset, router])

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

    const validationError = validateImageUpload(file, "Profile photo")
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

  const onSubmit = async (values: ProfileFormValues) => {
    if (!profile) return

    const isOperator = profile.role === "operator"
    if (isOperator && values.farmName.trim().length === 0) {
      setFieldError("farmName", {
        type: "manual",
        message: "Farm or group name is required for operator accounts",
      })
      return
    }

    const formData = new FormData()
    formData.append("name", values.name)
    formData.append("phone", values.phone)
    formData.append("district", values.district)
    formData.append("address", values.address)
    if (isOperator) {
      formData.append("farmName", values.farmName)
    }
    if (imageFile) {
      formData.append("image", imageFile)
    }

    try {
      const updated = await api.patch<UserSummary>(
        `${API_PATHS.users}/me`,
        formData
      )
      setProfile(updated)
      setPreviewUrl(updated.image ?? null)
      setImageFile(null)
      setImageError(null)
      reset({
        name: updated.name ?? "",
        phone: updated.phone ?? "",
        district: updated.district ?? "",
        address: updated.address ?? "",
        farmName: updated.farmName ?? "",
      })

      await refetchSession({ query: { disableCookieCache: true } })
      toast.success("Profile updated successfully")
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 401) {
        router.replace(
          `/login?redirect=${encodeURIComponent("/dashboard/profile")}`
        )
        return
      }
      const message =
        cause instanceof ApiError ? cause.message : "Could not update profile."
      toast.error(message)
    }
  }

  if (status === "loading") {
    return <ProfileSkeleton />
  }

  if (status === "error" || !profile) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <CircleAlert aria-hidden className="size-6" />
        </span>
        <h2 className="mt-4 font-heading text-xl">
          Couldn&apos;t load profile
        </h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error ?? "Please try again."}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => {
            setStatus("loading")
            setRefreshKey((k) => k + 1)
          }}
        >
          <RefreshCw aria-hidden className="size-4" />
          Retry
        </Button>
      </div>
    )
  }

  const role = resolveRole(profile.role)
  const isOperator = role === "operator"

  return (
    <div className="space-y-6">
      <section
        aria-label="Account summary"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-lg font-semibold text-primary-foreground">
            {previewUrl ? (
              // Profile photo preview or hosted ImageBB URL
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt={profile.name}
                className="size-full object-cover"
              />
            ) : (
              userInitials(profile.name)
            )}
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-heading text-lg font-semibold">
              {profile.name}
            </h2>
            <p className="truncate text-sm text-muted-foreground">
              {profile.email}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{ROLE_LABELS[role]}</Badge>
              {isOperator ? (
                <StatusBadge
                  status={profile.isVerified ? "confirmed" : "pending"}
                />
              ) : null}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-image"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            <ImagePlus aria-hidden className="size-4 text-primary" />
            <span>{imageFile ? imageFile.name : "Change Photo"}</span>
            <input
              id="profile-image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={isSubmitting}
              onChange={handleImageChange}
              className="sr-only"
            />
          </label>
          {imageError ? (
            <p role="alert" className="mt-1.5 text-xs text-destructive">
              {imageError}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-muted-foreground">
              JPEG, PNG, WebP, or GIF up to 5 MB
            </p>
          )}
        </div>
      </section>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 rounded-2xl border border-border bg-card p-6"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Full Name"
            htmlFor="profile-name"
            error={errors.name?.message}
          >
            <input
              id="profile-name"
              type="text"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.name)}
              className={inputClasses}
              {...register("name")}
            />
          </FormField>

          <FormField
            label="Email Address"
            htmlFor="profile-email"
            hint="Email cannot be changed"
          >
            <input
              id="profile-email"
              type="email"
              value={profile.email}
              disabled
              readOnly
              className={`${inputClasses} cursor-not-allowed opacity-70`}
            />
          </FormField>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Role"
            htmlFor="profile-role"
            hint="Role is managed by the platform"
          >
            <input
              id="profile-role"
              type="text"
              value={ROLE_LABELS[role]}
              disabled
              readOnly
              className={`${inputClasses} cursor-not-allowed opacity-70`}
            />
          </FormField>

          <FormField
            label="Phone Number"
            htmlFor="profile-phone"
            error={errors.phone?.message}
          >
            <input
              id="profile-phone"
              type="tel"
              disabled={isSubmitting}
              placeholder="e.g. 01712345678"
              aria-invalid={Boolean(errors.phone)}
              className={inputClasses}
              {...register("phone")}
            />
          </FormField>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="District"
            htmlFor="profile-district"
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
                    id="profile-district"
                    aria-invalid={Boolean(errors.district)}
                    className="h-10 w-full"
                  >
                    <SelectValue placeholder="Select your district" />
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

          {isOperator ? (
            <FormField
              label="Farm / Group Name"
              htmlFor="profile-farmName"
              error={errors.farmName?.message}
            >
              <input
                id="profile-farmName"
                type="text"
                disabled={isSubmitting}
                placeholder="e.g. Padma Mango Growers"
                aria-invalid={Boolean(errors.farmName)}
                className={inputClasses}
                {...register("farmName")}
              />
            </FormField>
          ) : null}
        </div>

        <FormField
          label="Address"
          htmlFor="profile-address"
          error={errors.address?.message}
        >
          <textarea
            id="profile-address"
            rows={3}
            disabled={isSubmitting}
            placeholder={
              isOperator
                ? "Farm or cooperative collection address"
                : "Default delivery address"
            }
            aria-invalid={Boolean(errors.address)}
            className={inputClasses}
            {...register("address")}
          />
        </FormField>

        <div className="flex justify-end pt-2">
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
    </div>
  )
}
