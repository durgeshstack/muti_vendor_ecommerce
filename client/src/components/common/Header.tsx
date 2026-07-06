"use client";
import { Plus, LogOut } from "lucide-react";
import { SidebarTrigger } from "../ui/sidebar";
import { Button } from "../ui/button";
import { useAuthStore } from "@/store/authStore";
import { api } from "@/lib/api";
import Link from "next/link";

import { useParams, useRouter } from "next/navigation";

export default function Header() {
  const { isAuthenticated, user, clearUser } = useAuthStore();
  const router = useRouter();
  const params = useParams();

  const handleLogout = async () => {
    try {
      const role = user?.role;
      await api.post('/users/logout');
      clearUser();
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      // Fallback: still clear user and redirect
      clearUser();
      router.push("/login");
    }
  };

  return (
    <header className="relative z-10 bg-background mb-2 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
      <div className="flex items-center justify-between pb-4 px-2 pt-2">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="text-zinc-400 hover:text-white" />
          <h1 className="font-bold text-xl tracking-tight text-white capitalize">
          {user?.role} Panel
          </h1>
        </div>
        
        {isAuthenticated && user ? (
          <div className="flex items-center gap-3">
           
            <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-sm font-bold text-white">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="h-6 w-px bg-zinc-800 mx-1"></div>
            <Button 
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-zinc-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg w-9 h-9"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="px-4 py-2 bg-white hover:bg-zinc-200 text-black font-semibold rounded-lg text-sm transition-all shadow-sm"
            >
              Sign In
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
