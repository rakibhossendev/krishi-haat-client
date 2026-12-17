import { z } from "zod"

import { MAX_UPLOAD_IMAGE_BYTES, validateImageUpload } from "./image"

export const MAX_BATCH_IMAGE_BYTES = MAX_UPLOAD_IMAGE_BYTES

export const createBatchSchema = z
  .object({
    cropId: z.string().min(1, "Please select a crop"),
    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters")
      .max(150, "Title must not exceed 150 characters"),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(2000, "Description must not exceed 2000 characters"),
    district: z.string().min(1, "Please select a district"),
    harvestDate: z
      .string()
      .min(1, "Harvest date is required")
      .refine((value) => {
        const parsed = new Date(value)
        return !Number.isNaN(parsed.getTime()) && parsed.getTime() > Date.now()
      }, "Harvest date must be in the future"),
    totalKg: z
      .number({ message: "Total kg must be a valid number" })
      .positive("Total kg must be greater than 0"),
    pricePerKg: z
      .number({ message: "Price per kg must be a valid number" })
      .positive("Price per kg must be greater than 0"),
    minOrderKg: z
      .number({ message: "Minimum order kg must be a valid number" })
      .positive("Minimum order kg must be greater than 0"),
    deliveryCharge: z
      .number({ message: "Delivery charge must be a valid number" })
      .min(0, "Delivery charge cannot be negative"),
  })
  .superRefine((values, ctx) => {
    if (values.minOrderKg > values.totalKg) {
      ctx.addIssue({
        code: "custom",
        path: ["minOrderKg"],
        message: "Minimum order kg cannot exceed total kg",
      })
    }
  })

export type CreateBatchValues = z.infer<typeof createBatchSchema>

/** Client-side UX check matching the server's image validation rules. */
export function validateBatchImageFile(file: File | null): string | null {
  return validateImageUpload(file, "Batch image")
}
