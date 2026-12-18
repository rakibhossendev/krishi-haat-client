import type { OrderStatus, PaymentStatus } from "./batch"

export interface Order {
  _id: string
  batchId: string
  batchTitle: string
  cropName: string
  image: string
  harvestDate: string
  operatorEmail: string
  farmName: string
  buyerName: string
  buyerEmail: string
  buyerPhone?: string
  deliveryAddress?: string
  deliveryDistrict?: string
  quantityKg: number
  pricePerKg: number
  subtotal?: number
  deliveryCharge: number
  totalAmount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  tranId: string
  createdAt: string
}

export interface PreOrderResponse {
  order: Order
  checkoutUrl?: string
  sessionId?: string
  gatewayUrl: string
}
