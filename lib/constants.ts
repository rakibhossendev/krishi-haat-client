import type { CropCategory } from "@/types/crop"

/** Crop master-data categories — assignment: crops.category enum. */
export const CROP_CATEGORIES: CropCategory[] = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
]

/** Public API paths (all requests go through lib/api.ts). */
export const API_PATHS = {
  batches: "/api/batches",
  crops: "/api/crops",
} as const
