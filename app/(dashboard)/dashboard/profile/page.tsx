import type { Metadata } from "next"

import { ProfileForm } from "@/components/forms/profile-form"

export const metadata: Metadata = {
  title: "Profile",
}

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl tracking-tight">My Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your personal details, contact information, and profile photo.
        </p>
      </div>

      <ProfileForm />
    </div>
  )
}
