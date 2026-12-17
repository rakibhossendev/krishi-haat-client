import { z } from "zod"

const ALLOWED_IMAGE_TYPES = new Set<string>([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
])

export const MAX_BATCH_IMAGE_BYTES = 5 * 1024 * 1024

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
  if (!file) {
    return "Batch image is required"
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return "Invalid image type. Use JPEG, PNG, WebP, or GIF"
  }
  if (file.size <= 0) {
    return "Image file cannot be empty"
  }
  if (file.size > MAX_BATCH_IMAGE_BYTES) {
    return "Image size must not exceed 5 MB"
  }
  return null
}
