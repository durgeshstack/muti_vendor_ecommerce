import { LayoutDashboard, Store, Users, Settings } from "lucide-react";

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
];

export const ADMINSIDEBAR = [
  {
    id: "dashboard",
    name: "Dashboard",
    icon: LayoutDashboard,
  },
];

export const STAFFSIDEBAR = [
  {
    id: "dashboard",
    name: "Dashboard",
    icon: LayoutDashboard,
  },
];
