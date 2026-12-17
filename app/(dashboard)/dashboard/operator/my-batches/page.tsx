import type { Metadata } from "next"

import { MyBatchesManager } from "@/components/batches/my-batches-manager"

export const metadata: Metadata = {
  title: "My Batches",
}

export default function MyBatchesPage() {
  return <MyBatchesManager />
}
