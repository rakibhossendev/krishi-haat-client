import type { Metadata } from "next"

import { RegisterForm } from "@/components/forms/register-form"

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Join KrishiHaat to pre-order this season's harvest straight from verified farmer groups in Bangladesh.",
}

export default function RegisterPage() {
  return (
    <div className="section-container section-spacing">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-6 text-center">
          <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Join KrishiHaat
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Pre-order the upcoming harvest — straight from the farmer.
          </p>
        </div>
        <RegisterForm />
      </div>
    </div>
  )
}
