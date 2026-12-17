import type { Metadata } from "next"

import { BatchOrdersView } from "@/components/batches/batch-orders-view"

export const metadata: Metadata = {
  title: "Batch Orders",
}

interface BatchOrdersPageProps {
  params: Promise<{ id: string }>
}

export default async function BatchOrdersPage({
  params,
}: BatchOrdersPageProps) {
  const { id } = await params
  return <BatchOrdersView batchId={id} />
}
