import { z } from "zod"

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must not exceed 100 characters"),
  phone: z.string().trim().max(30, "Phone must not exceed 30 characters"),
  district: z.string().trim().max(80, "District must not exceed 80 characters"),
  address: z.string().trim().max(300, "Address must not exceed 300 characters"),
  farmName: z
    .string()
    .trim()
    .max(120, "Farm or group name must not exceed 120 characters"),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
