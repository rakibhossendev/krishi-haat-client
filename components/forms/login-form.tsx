"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { FormField, inputClasses } from "@/components/forms/form-field"
import { Button } from "@/components/ui/button"
import { clearAuthToken, getAuthToken } from "@/lib/api/get-auth-token"
import { authClient } from "@/lib/auth-client"
import { authErrorMessage } from "@/lib/auth-errors"
import { loginSchema, type LoginInput } from "@/lib/schemas/auth"

function dashboardForRole(role: string | undefined): string {
  return role === "operator" || role === "admin"
    ? `/dashboard/${role}`
    : "/dashboard/user"
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
      />
    </svg>
  )
}

type LoginFormProps = {
  /** Path the visitor originally requested — sent back there after login. */
  redirect: string | null
}

export function LoginForm({ redirect }: LoginFormProps) {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  })

  async function onSubmit(values: LoginInput) {
    const { data, error } = await authClient.signIn.email(values)

    if (error || !data) {
      toast.error(
        authErrorMessage(error, "Could not sign in. Check your credentials.")
      )
      return
    }

    clearAuthToken()
    await getAuthToken()
    toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`)
    router.replace(redirect ?? dashboardForRole(data.user.role))
    router.refresh()
  }

  async function handleGoogleSignIn() {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: redirect ?? "/dashboard/user",
    })

    if (error) {
      toast.error(
        authErrorMessage(
          error,
          "Google sign-in is not configured yet. Add your OAuth keys to .env.local."
        )
      )
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
    >
      <div className="grid gap-5">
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
        >
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            aria-invalid={Boolean(errors.password)}
            className={inputClasses}
            {...register("password")}
          />
        </FormField>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? (
            <>
              <Loader2 aria-hidden className="animate-spin" />
              Signing in…
            </>
          ) : (
            "Log in"
          )}
        </Button>

        <div className="relative my-1 text-center">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-border"
          />
          <span className="relative bg-card px-3 text-xs text-muted-foreground">
            or
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          onClick={handleGoogleSignIn}
        >
          <GoogleIcon />
          Continue with Google
        </Button>
      </div>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        New to KrishiHaat?{" "}
        <Link
          href="/register"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  )
}
