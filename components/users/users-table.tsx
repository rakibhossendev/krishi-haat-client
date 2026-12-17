import { Badge } from "@/components/ui/badge"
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
}

/**
 * Admin user table: identity, role, contact, verification and join date —
 * exactly the fields the API whitelists, never auth internals.
 */
export function UsersTable({ users }: UsersTableProps) {
  return (
    <Table className="min-w-[760px]">
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>District</TableHead>
          <TableHead>Verification</TableHead>
          <TableHead>Joined</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user._id}>
            <TableCell>
              <div className="font-medium">{user.name}</div>
              <div className="text-sm text-muted-foreground">{user.email}</div>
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
              <Badge
                variant={user.isVerified ? "default" : "outline"}
                className={
                  user.isVerified ? undefined : "text-muted-foreground"
                }
              >
                {user.isVerified ? "Verified" : "Unverified"}
              </Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">
              <time dateTime={user.createdAt}>
                {formatJoinedDate(user.createdAt)}
              </time>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
