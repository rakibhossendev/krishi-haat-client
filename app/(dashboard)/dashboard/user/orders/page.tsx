import type { Metadata } from "next"

import { MyOrdersManager } from "@/components/orders/my-orders-manager"

export const metadata: Metadata = {
  title: "My Orders",
}

export default function MyOrdersPage() {
  return <MyOrdersManager />
}
