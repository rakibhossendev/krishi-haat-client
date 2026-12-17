import { Loader2, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { UserSummary } from "@/types/user"

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  operator: "Operator",
  user: "User",
}

const ROLE_BADGE_CLASSES: Record<string, string> = {
  admin:
    "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  operator: "bg-primary/10 text-primary",
  user: "bg-secondary text-secondary-foreground",
}

function formatJoinedDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

interface UsersTableProps {
  users: UserSummary[]
  currentUserEmail?: string | null
  updatingUserIds: ReadonlySet<string>
  deletingUserIds: ReadonlySet<string>
  onVerificationChange: (userId: string, isVerified: boolean) => void
  onDeleteRequest: (user: UserSummary) => void
}

/**
 * Admin user table: identity, role, contact, verification, join date and delete
 * action — exactly the fields the API whitelists, never auth internals.
 */
export function UsersTable({
  users,
  currentUserEmail,
  updatingUserIds,
  deletingUserIds,
  onVerificationChange,
  onDeleteRequest,
}: UsersTableProps) {
  return (
    <Table className="min-w-[820px]">
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>District</TableHead>
          <TableHead>Verification</TableHead>
          <TableHead>Joined</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => {
          const isSelf =
            Boolean(currentUserEmail) &&
            user.email.toLowerCase() === currentUserEmail?.toLowerCase()
          const isUpdating = updatingUserIds.has(user._id)
          const isDeleting = deletingUserIds.has(user._id)

          return (
            <TableRow key={user._id}>
              <TableCell>
                <div className="font-medium">{user.name}</div>
                <div className="text-sm text-muted-foreground">
                  {user.email}
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  className={
                    ROLE_BADGE_CLASSES[user.role] ?? ROLE_BADGE_CLASSES.user
                  }
                >
                  {ROLE_LABELS[user.role] ?? "User"}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {user.phone || "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {user.district || "—"}
              </TableCell>
              <TableCell>
                {user.role === "operator" ? (
                  <div className="flex items-center gap-2">
                    <Select
                      value={user.isVerified ? "verified" : "unverified"}
                      disabled={isUpdating || isDeleting}
                      onValueChange={(nextValue) => {
                        if (
                          nextValue === "verified" ||
                          nextValue === "unverified"
                        ) {
                          const nextIsVerified = nextValue === "verified"
                          if (nextIsVerified !== user.isVerified) {
                            onVerificationChange(user._id, nextIsVerified)
                          }
                        }
                      }}
                    >
                      <SelectTrigger
                        size="sm"
                        aria-label={`Verification status for ${user.name}`}
                        className={
                          user.isVerified
                            ? "min-w-[116px] border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : "min-w-[116px] border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        }
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="verified">Verified</SelectItem>
                        <SelectItem value="unverified">Unverified</SelectItem>
                      </SelectContent>
                    </Select>
                    {isUpdating ? (
                      <Loader2
                        className="size-4 animate-spin text-muted-foreground"
                        aria-label="Updating verification status"
                      />
                    ) : null}
                  </div>
                ) : (
                  <Badge
                    variant={user.isVerified ? "default" : "outline"}
                    className={
                      user.isVerified ? undefined : "text-muted-foreground"
                    }
                  >
                    {user.isVerified ? "Verified" : "Unverified"}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">
                <time dateTime={user.createdAt}>
                  {formatJoinedDate(user.createdAt)}
                </time>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isSelf || isDeleting || isUpdating}
                  title={
                    isSelf
                      ? "You cannot delete your own account"
                      : `Delete ${user.name}`
                  }
                  aria-label={`Delete ${user.name}`}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => onDeleteRequest(user)}
                >
                  {isDeleting ? (
                    <Loader2 aria-hidden className="size-4 animate-spin" />
                  ) : (
                    <Trash2 aria-hidden className="size-4" />
                  )}
                </Button>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
