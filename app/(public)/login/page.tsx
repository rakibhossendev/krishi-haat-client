import type { Metadata } from "next"

import { LoginForm } from "@/components/forms/login-form"

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Sign in to your KrishiHaat account to manage pre-orders and harvest batches.",
}

type LoginPageProps = {
  searchParams: Promise<{ redirect?: string }>
}

/** Only same-site paths are honored (never external URLs). */
function safeRedirectPath(value: string | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null
  return value
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  const redirect = safeRedirectPath(params.redirect)

  return (
    <div className="section-container section-spacing">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-6 text-center">
          <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Log in to track your pre-orders and harvest batches.
          </p>
        </div>
        <LoginForm redirect={redirect} />
      </div>
    </div>
  )
}
