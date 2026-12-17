import type { Metadata } from "next"

import { BatchForm } from "@/components/forms/batch-form"

export const metadata: Metadata = {
  title: "Add a Batch",
}

export default function AddBatchPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl tracking-tight">
          Add a Harvest Batch
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          List an upcoming harvest so city buyers can pre-order directly from
          your farm.
        </p>
      </div>

      <BatchForm />
    </div>
  )
}
