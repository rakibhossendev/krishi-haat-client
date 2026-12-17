import type { Metadata } from "next"

import { AdminBatchesManager } from "@/components/batches/admin-batches-manager"

export const metadata: Metadata = {
  title: "All Batches",
}

export default function AdminBatchesPage() {
  return <AdminBatchesManager />
}
