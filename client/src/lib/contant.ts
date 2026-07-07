import { LayoutDashboard, Store } from "lucide-react";

export enum ROLES {
  "SUPER_ADMIN" = "super_admin",
  "ADMIN" = "admin",
  "STAFF" = "staff",
  "CUSTOMER" = "customer",
}

export const DASHBOARD_MAP = {
  [ROLES.ADMIN]: "/admin/dashboard",
  [ROLES.SUPER_ADMIN]: "/super-admin",
  [ROLES.STAFF]: "/staff/dashboard",
};

export const SUPERADMINSIDEBAR = [
  {
    id: "dashboard",
    name: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "manage-shop",
    name: "Manage Shops",
    icon: Store,
  },
  {
    id: "master",
    name: "Master",
    icon: Store,
    subItems: [
      { id: "manage-brands", name: "Brands" },
    ]
  }
];

export const ADMINSIDEBAR = [
  {
    id: "dashboard",
    name: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "master",
    name: "Master",
    icon: Store,
    subItems: [
      { id: "manage-brands", name: "Brands" },
    ]
  }
];

export const STAFFSIDEBAR = [
  {
    id: "dashboard",
    name: "Dashboard",
    icon: LayoutDashboard,
  },
];
