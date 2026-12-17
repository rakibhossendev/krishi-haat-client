export type PaymentRecordStatus = "VALID" | "FAILED" | "CANCELLED"

export interface PaymentRecord {
  _id: string
  orderId: string
  batchId: string
  tranId: string
  valId?: string
  amount: number
  currency: string
  status: PaymentRecordStatus
  cardType: string
  buyerEmail: string
  operatorEmail: string
  cropName: string
  createdAt: string
}

export interface AdminPaymentsResponseData {
  payments: PaymentRecord[]
  totalValidRevenue: number
}
