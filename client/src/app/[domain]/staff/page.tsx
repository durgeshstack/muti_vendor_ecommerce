"use client";

import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

import Header from "@/components/common/Header";
import Sidebar from "@/components/common/Sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { STAFFSIDEBAR } from "@/lib/contant";
import Dashboard from "@/components/super-admin/Dashboard";
import RoleGuard from "@/components/common/RoleGuard";

export default function StaffDashboardPage() {
  const searchParams = useSearchParams();
  const { user } = useAuthStore();
  const activePage = searchParams.get("page") || "dashboard";
 
  // In a real app, shopName might come from the user's shop or domain
  const shopName = "My Shop"; 

  return (
    <RoleGuard allowedRole="staff" fallbackPath="/dashboard">
      <SidebarProvider>
          <Sidebar
            activePage={activePage}
            shop={{ shop_name: shopName, role: "Staff" }}
            sidebarItems={STAFFSIDEBAR}
          />
          <main className="flex-1 px-4 pt-4 overflow-y-auto bg-background">
            <Header  />
            {activePage === "dashboard" && <Dashboard />}
          </main>
      </SidebarProvider>
    </RoleGuard>
  );
}
