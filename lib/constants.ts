import type { CropCategory } from "@/types/crop"
import type { Role } from "@/types/auth"
import type { LucideIcon } from "lucide-react"
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  ChartNoAxesCombined,
  Settings,
  UserRound,
  ClipboardList,
  Store,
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
  {
    title: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "operator", "user"],
  },
  {
    title: "Users",
    href: "/dashboard/admin/users",
    icon: Users,
    roles: ["admin"],
  },
  {
    title: "Products",
    href: "/dashboard/admin/products",
    icon: Package,
    roles: ["admin"],
  },
  {
    title: "Orders",
    href: "/dashboard/admin/orders",
    icon: ShoppingCart,
    roles: ["admin"],
  },
  {
    title: "Analytics",
    href: "/dashboard/admin/analytics",
    icon: ChartNoAxesCombined,
    roles: ["admin"],
  },
  {
    title: "Products",
    href: "/dashboard/operator/products",
    icon: Store,
    roles: ["operator"],
  },
  {
    title: "Orders",
    href: "/dashboard/operator/orders",
    icon: ClipboardList,
    roles: ["operator"],
  },
  {
    title: "My Orders",
    href: "/dashboard/user/orders",
    icon: ShoppingCart,
    roles: ["user"],
  },
  {
    title: "Profile",
    href: "/dashboard/user/profile",
    icon: UserRound,
    roles: ["user"],
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    roles: ["admin", "operator", "user"],
  },
]

export function getDashboardMenu(role: Role) {
  return DASHBOARD_MENU.filter((item) =>
    item.roles.includes(role)
  )
}


/** Public API paths (all requests go through lib/api.ts). */
export const API_PATHS = {
  batches: "/api/batches",
  crops: "/api/crops",
} as const
