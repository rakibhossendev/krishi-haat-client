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
  operatorDistrict?: string | null
  farmName: string
  createdAt: string
  updatedAt?: string
}

export interface OperatorBatchSummary extends Batch {
  soldKg: number
  confirmedOrdersCount: number
  canDelete: boolean
}

export type OrderStatus =
  "pending" | "confirmed" | "dispatched" | "delivered" | "failed" | "cancelled"

export type PaymentStatus = "unpaid" | "paid" | "refund_pending"

export interface BatchOrderItem {
  _id: string
  batchId: string
  buyerName: string
  quantityKg: number
  totalAmount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

export interface BatchStatusUpdateResult {
  batch: Batch
  updatedOrdersCount: number
  refundPendingOrdersCount: number
}

export interface BatchListResponse {
  batches: Batch[]
  total: number
  page: number
  totalPages: number
}
