import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { ShieldAlert, ArrowLeft, Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRole: string | string[];
  fallbackPath?: string;
}

export default function RoleGuard({
  children,
  allowedRole,
  fallbackPath = "/dashboard",
}: RoleGuardProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  
  // 1. Force a strict client mount check state variable
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 2. Until the component has fully mounted in the browser DOM, render NOTHING.
  // This blocks the Server-Side pre-rendered "Access Restricted" markup from displaying.
  if (!isMounted) {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Loading Configuration...</p>
      </div>
    );
  }

  // 3. Perform authorization matching safely now that we are running 100% on the client
  const isAllowed = Array.isArray(allowedRole) 
    ? allowedRole.includes(user?.role || '')
    : user?.role === allowedRole;

  if (!user || !isAllowed) {
    return (
      <div className="max-w-md mx-auto my-20 bg-card text-card-foreground border border-border rounded-3xl p-8 shadow-xl text-center space-y-6">
        <div className="inline-flex p-4 bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400 rounded-full">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground">Access Restricted</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm font-medium">
            This workspace console is exclusively reserved for system{" "}
            <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-black text-destructive">
              {Array.isArray(allowedRole) ? allowedRole.join(" or ") : allowedRole}
            </code>{" "}
            users.
          </p>
        </div>
        <button
          onClick={() => router.push(fallbackPath)}
          className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-2xl transition-colors flex items-center justify-center gap-2 text-sm shadow-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    );
  }

  return <>{children}</>;
}