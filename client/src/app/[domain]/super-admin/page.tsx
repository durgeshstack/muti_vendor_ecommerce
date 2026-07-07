"use client";


import { useSearchParams } from "next/navigation";

import { useAuthStore } from "@/store/authStore";

import Header from "@/components/common/Header";
import Sidebar from "@/components/common/Sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { SUPERADMINSIDEBAR } from "@/lib/contant";
import Dashboard from "@/components/super-admin/Dashboard";
import ShopList from "@/components/super-admin/manage-shop/ShopList";
import RoleGuard from "@/components/common/RoleGuard";
import BrandList from "@/components/common/manage-brands/BrandList";

// Form schema for shop create/edit

export default function AdminPanelPage() {
  const searchParams = useSearchParams();
  const { user } = useAuthStore();
  const activePage = searchParams.get("page") || "dashboard";
 
  return (
    <RoleGuard allowedRole="super_admin" fallbackPath="/dashboard">
      <SidebarProvider>
          <Sidebar
            activePage={activePage}
            shop={{ shop_name: "Global", role: "Super admin" }}
            sidebarItems={SUPERADMINSIDEBAR}
          />
          <main className="flex-1 px-4 pt-4 overflow-y-auto bg-background">
            <Header />
            {activePage === "dashboard" && <Dashboard />}
            {activePage === "manage-shop" && <ShopList />}
            {activePage === "manage-brands" && <BrandList />}
          </main>
     
      </SidebarProvider>
    </RoleGuard>
  );
}
