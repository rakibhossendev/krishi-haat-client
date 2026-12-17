import { z } from "zod"

import { DISTRICTS } from "@/lib/constants"

/**
 * Register form schema — mirrors the server rules (BetterAuth config in
 * `lib/auth.ts`): password ≥6 chars with upper + lower letters, Admin can
 * never be chosen, farm name required for operators. Client copy is for UX
 * only; the server is authoritative.
 */
export const registerSchema = z
  .object({
    name: z.string().min(2, "Enter your full name"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Enter a valid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Z]/, "Add at least one uppercase letter")
      .regex(/[a-z]/, "Add at least one lowercase letter"),
    phone: z
      .string()
      .min(1, "Phone number is required")
      .regex(
        /^(?:\+880|0)1[3-9]\d{8}$/,
        "Enter a valid Bangladeshi mobile number (e.g. 01712345678)"
      ),
    district: z
      .string()
      .min(1, "Select your district")
      .refine(
        (value) => (DISTRICTS as readonly string[]).includes(value),
        "Select a valid district"
      ),
    accountType: z.enum(["user", "operator"]),
    farmName: z.string().max(120, "Farm / group name is too long").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.accountType === "operator" && !data.farmName?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["farmName"],
        message: "Farm / group name is required for operator accounts",
      })
    }
  })

/** Login form schema — correctness only (complexity is a sign-up rule). */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
