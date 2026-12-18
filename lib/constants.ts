import type { CropCategory } from "@/types/crop"
import type { Role } from "@/types/auth"
import type { LucideIcon } from "lucide-react"
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  CreditCard,
  PlusCircle,
  ClipboardList,
  Sprout,
  UserRound,
} from "lucide-react"

/** Crop master-data categories — assignment: crops.category enum. */
export const CROP_CATEGORIES: CropCategory[] = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
]

/** All 64 districts of Bangladesh — register form dropdown (assignment). */
export const DISTRICTS: readonly string[] = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Narail",
  "Narayanganj",
  "Naogaon",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
]

/** Display labels for auth roles (avatar dropdown, badges). */
export const ROLE_LABELS: Record<Role, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
}

// Dashboard all menu in here

export type DashboardMenuItem = {
  title: string
  href: string
  icon: LucideIcon
  roles: Role[]
}

export const DASHBOARD_MENU: DashboardMenuItem[] = [
  // Overview
  {
    title: "Overview",
    href: "/overview",
    icon: LayoutDashboard,
    roles: ["admin", "operator", "user"],
  },

  // Admin
  {
    title: "Manage Crops",
    href: "/admin/crops",
    icon: Sprout,
    roles: ["admin"],
  },
  {
    title: "Manage Users",
    href: "/admin/users",
    icon: Users,
    roles: ["admin"],
  },
  {
    title: "All Batches",
    href: "/admin/batches",
    icon: Package,
    roles: ["admin"],
  },
  {
    title: "Transactions",
    href: "/admin/transactions",
    icon: CreditCard,
    roles: ["admin"],
  },

  // Operator
  {
    title: "Add a Batch",
    href: "/operator/add-batch",
    icon: PlusCircle,
    roles: ["operator"],
  },
  {
    title: "My Batches",
    href: "/operator/my-batches",
    icon: Package,
    roles: ["operator"],
  },

  // User
  {
    title: "My Orders",
    href: "/user/orders",
    icon: ShoppingCart,
    roles: ["user"],
  },
  {
    title: "Payment History",
    href: "/user/payments",
    icon: ClipboardList,
    roles: ["user"],
  },

  // Shared
  {
    title: "Profile",
    href: "/profile",
    icon: UserRound,
    roles: ["admin", "operator", "user"],
  },
]

export function getDashboardMenu(role: Role) {
  return DASHBOARD_MENU.filter((item) => item.roles.includes(role)).map(
    (item) => ({
      ...item,
      href:
        item.href === "/overview"
          ? `/dashboard/${role}`
          : item.href === "/profile"
            ? "/dashboard/profile"
            : `/dashboard${item.href}`,
    })
  )
}

/** Public API paths (all requests go through lib/api/api-client.ts). */
export const API_PATHS = {
  ai: "/api/ai",
  batches: "/api/batches",
  crops: "/api/crops",
  dashboard: "/api/dashboard",
  orders: "/api/orders",
  payments: "/api/payments",
  users: "/api/users",
} as const
