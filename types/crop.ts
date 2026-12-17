export type CropCategory =
  "Fruit" | "Vegetable" | "Rice & Grain" | "Fish" | "Honey & Dairy" | "Spice"

export interface Crop {
  _id: string
  name: string
  category: CropCategory
  image: string
  season: string
  description: string
  isActive: boolean
  createdAt: string
  updatedAt?: string
}

export interface AdminCropSummary extends Crop {
  batchesCount: number
}
