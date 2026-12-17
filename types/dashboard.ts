import type { BatchStatus, OrderStatus, PaymentStatus } from "@/types/batch"

export interface MonthlyTrendPoint {
  month: string
  amount: number
  orders: number
}

export type BatchStatusBreakdown = Record<BatchStatus, number>
export type OrderStatusBreakdown = Record<OrderStatus, number>

export interface RecentOrderSummary {
  _id: string
  batchTitle: string
  cropName: string
  buyerName: string
  quantityKg: number
  totalAmount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

export interface RecentTransactionSummary {
  _id: string
  tranId: string
  cropName: string
  amount: number
  status: "VALID" | "FAILED" | "CANCELLED"
  cardType: string
  createdAt: string
}

export interface RecentBatchSummary {
  _id: string
  title: string
  cropName: string
  totalKg: number
  availableKg: number
  soldKg: number
  pricePerKg: number
  status: BatchStatus
  harvestDate: string
}

export interface AdminDashboardStats {
  users: {
    total: number
    customers: number
    operators: number
    admins: number
    verifiedOperators: number
    unverifiedOperators: number
  }
  batches: {
    total: number
    byStatus: BatchStatusBreakdown
  }
  orders: {
    total: number
    byStatus: OrderStatusBreakdown
  }
  revenue: {
    totalRevenue: number
    validPaymentsCount: number
  }
  monthlyTrends: MonthlyTrendPoint[]
  recentOrders: RecentOrderSummary[]
  recentTransactions: RecentTransactionSummary[]
}

export interface OperatorDashboardStats {
  isVerified: boolean
  batches: {
    total: number
    byStatus: BatchStatusBreakdown
    totalKg: number
    availableKg: number
    soldKg: number
  }
  orders: {
    total: number
    byStatus: OrderStatusBreakdown
  }
  earnings: {
    totalEarnings: number
    validPaymentsCount: number
  }
  monthlyTrends: MonthlyTrendPoint[]
  recentBatches: RecentBatchSummary[]
  recentOrders: RecentOrderSummary[]
}

export interface UserDashboardStats {
  orders: {
    total: number
    byStatus: OrderStatusBreakdown
    totalKgPurchased: number
  }
  spending: {
    totalSpending: number
    validPaymentsCount: number
  }
  monthlyTrends: MonthlyTrendPoint[]
  recentOrders: RecentOrderSummary[]
  recentTransactions: RecentTransactionSummary[]
}
