import type { Metadata } from "next"

import { MyPaymentsManager } from "@/components/payments/my-payments-manager"

export const metadata: Metadata = {
  title: "Payment History",
}

export default function MyPaymentsPage() {
  return <MyPaymentsManager />
}
