import { z } from "zod"

import { CROP_CATEGORIES } from "@/lib/constants"
import type { CropCategory } from "@/types/crop"

const CATEGORY_VALUES = CROP_CATEGORIES as [CropCategory, ...CropCategory[]]

export const cropFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Crop name must be at least 2 characters")
    .max(100, "Crop name must not exceed 100 characters"),
  category: z.enum(CATEGORY_VALUES, {
    message: "Please select a valid category",
  }),
  season: z
    .string()
    .trim()
    .min(2, "Season must be at least 2 characters")
    .max(100, "Season must not exceed 100 characters"),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters")
    .max(1000, "Description must not exceed 1000 characters"),
  isActive: z.boolean(),
})

export type CropFormValues = z.infer<typeof cropFormSchema>
