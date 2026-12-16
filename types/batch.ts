import type { CropCategory } from "./crop"

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled"

export interface Batch {
  _id: string
  cropId: string
  cropName: string
  category: CropCategory
  title: string
  description: string
  image: string
  district: string
  harvestDate: string
  totalKg: number
  availableKg: number
  pricePerKg: number
  minOrderKg: number
  deliveryCharge: number
  status: BatchStatus
  operatorName: string
  operatorEmail: string
  farmName: string
  createdAt: string
}

export interface BatchListResponse {
  batches: Batch[]
  total: number
  page: number
  totalPages: number
}
