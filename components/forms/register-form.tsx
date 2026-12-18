"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { FormField, inputClasses } from "@/components/forms/form-field"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { clearAuthToken, getAuthToken } from "@/lib/api/get-auth-token"
import { authClient } from "@/lib/auth-client"
import { authErrorMessage } from "@/lib/auth-errors"
import { DISTRICTS } from "@/lib/constants"
import { registerSchema, type RegisterInput } from "@/lib/schemas/auth"
import { cn } from "@/lib/utils"

const ACCOUNT_TYPES = [
  {
    value: "user",
    title: "User (Buyer)",
    description: "Pre-order harvests for my home",
  },
  {
    value: "operator",
    title: "Operator (Farmer group)",
    description: "Sell my farm's upcoming harvest",
  },
] as const

export function RegisterForm() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      district: "",
      accountType: "user",
      farmName: "",
    },
  })

  const accountType = useWatch({ control, name: "accountType" })

  async function onSubmit(values: RegisterInput) {
    const { accountType: selectedType, farmName, ...credentials } = values

    const { error } = await authClient.signUp.email({
      ...credentials,
      // Admin can never be chosen — the server coerces anything else too.
      role: selectedType,
      ...(selectedType === "operator" && farmName ? { farmName } : {}),
    })

    if (error) {
      toast.error(
        authErrorMessage(
          error,
          "Could not create your account. Please try again."
        )
      )
      return
    }

    clearAuthToken()
    await getAuthToken()
    toast.success("Account created! Welcome to KrishiHaat.")
    router.replace(
      selectedType === "operator" ? "/dashboard/operator" : "/dashboard/user"
    )
    router.refresh()
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
    >
      <div className="grid gap-5">
        <FormField
          label="Full name"
          htmlFor="name"
          error={errors.name?.message}
        >
          <input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            aria-invalid={Boolean(errors.name)}
            className={inputClasses}
            {...register("name")}
          />
        </FormField>

        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            className={inputClasses}
            {...register("email")}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
          hint="At least 6 characters, with one uppercase and one lowercase letter."
        >
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            aria-invalid={Boolean(errors.password)}
            className={inputClasses}
            {...register("password")}
          />
        </FormField>

        <FormField
          label="Phone"
          htmlFor="phone"
          error={errors.phone?.message}
          hint="e.g. 01712345678"
        >
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            aria-invalid={Boolean(errors.phone)}
            className={inputClasses}
            {...register("phone")}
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
                onValueChange={(value) => field.onChange(value ?? "")}
              >
                <SelectTrigger
                  id="district"
                  size="default"
                  aria-invalid={Boolean(errors.district)}
                  className="h-9 w-full"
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

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Account type</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ACCOUNT_TYPES.map((option) => (
              <label
                key={option.value}
                className={cn(
                  "cursor-pointer rounded-xl border p-3 transition-colors",
                  "has-[:checked]:border-primary has-[:checked]:bg-primary/5",
                  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/40",
                  "hover:border-primary/40"
                )}
              >
                <input
                  type="radio"
                  value={option.value}
                  className="sr-only"
                  {...register("accountType")}
                />
                <span className="block text-sm font-medium">
                  {option.title}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {option.description}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {accountType === "operator" ? (
          <FormField
            label="Farm / Group name"
            htmlFor="farmName"
            error={errors.farmName?.message}
            hint="Shown to buyers on your harvest batches."
          >
            <input
              id="farmName"
              type="text"
              autoComplete="organization"
              placeholder="e.g. Rajshahi Mango Growers"
              aria-invalid={Boolean(errors.farmName)}
              className={inputClasses}
              {...register("farmName")}
            />
          </FormField>
        ) : null}

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? (
            <>
              <Loader2 aria-hidden className="animate-spin" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </div>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  )
}
