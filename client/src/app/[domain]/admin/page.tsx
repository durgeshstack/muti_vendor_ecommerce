"use client";

import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

import Header from "@/components/common/Header";
import Sidebar from "@/components/common/Sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ADMINSIDEBAR } from "@/lib/contant";
import Dashboard from "@/components/super-admin/Dashboard";
import RoleGuard from "@/components/common/RoleGuard";
import { useShopStore } from "@/store/shopStore";
import BrandList from "@/components/common/manage-brands/BrandList";

export default function AdminDashboardPage() {
  const searchParams = useSearchParams();
   const { shopData } = useShopStore();
  const activePage = searchParams.get("page") || "dashboard";
 

  const shopName = shopData?.shop_name || ""

  return (
    <RoleGuard allowedRole="admin" fallbackPath="/dashboard">
      <SidebarProvider>
          <Sidebar
            activePage={activePage}
            shop={{ shop_name: shopName, role: "Admin",logo_small:shopData?.logo_small }}
            sidebarItems={ADMINSIDEBAR}
          />
          <main className="flex-1 px-4 pt-4 overflow-y-auto bg-background">
            <Header />
            {activePage === "dashboard" && <Dashboard />}
            {activePage === "manage-brands" && <BrandList />}
          </main>
      </SidebarProvider>

    </RoleGuard>
  );
}
