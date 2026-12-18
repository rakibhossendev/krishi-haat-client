import type { Metadata } from "next"

import { BatchDetailsView } from "@/components/batches/batch-details-view"

export const metadata: Metadata = {
  title: "Batch Details",
}

interface BatchDetailsPageProps {
  params: Promise<{ id: string }>
}

export default async function BatchDetailsPage({
  params,
}: BatchDetailsPageProps) {
  const { id } = await params
  return <BatchDetailsView batchId={id} />
}
