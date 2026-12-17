import type { Metadata } from "next"

import { AdminTransactionsManager } from "@/components/payments/admin-transactions-manager"

export const metadata: Metadata = {
  title: "Transactions",
}

export default function AdminTransactionsPage() {
  return <AdminTransactionsManager />
}
