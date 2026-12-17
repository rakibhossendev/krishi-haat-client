import type { Metadata } from "next"

import { UsersManager } from "@/components/users/users-manager"

export const metadata: Metadata = {
  title: "Manage Users",
}

export default function ManageUsersPage() {
  return <UsersManager />
}
