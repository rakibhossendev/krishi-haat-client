import type { Metadata } from "next"

import { CropsManager } from "@/components/crops/crops-manager"

export const metadata: Metadata = {
  title: "Manage Crops",
}

export default function ManageCropsPage() {
  return <CropsManager />
}
