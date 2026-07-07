'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import { usePathname, useRouter } from 'next/navigation';
import { Activity } from 'lucide-react';



export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, setUser, clearUser } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const isAuthPage =
      pathname?.endsWith('/login') ||
      pathname?.endsWith('/register') ||
      pathname?.endsWith('/forget-password') ||
      pathname?.endsWith('/reset-password');

    const isProtectedPage =
      pathname?.includes('/dashboard') ||
      pathname?.includes('/super-admin') ||
      pathname?.includes('/admin') ||
      pathname?.includes('/staff');

    const redirectUserToDashboard = (role: string) => {
      if (role === 'super_admin') router.push('/super-admin');
      else if (role === 'admin') router.push('/admin');
      else if (role === 'staff') router.push('/staff');
      else router.push('/dashboard');
    };

    if (user) {
      if (isAuthPage) {
        redirectUserToDashboard(user.role);
      }
      setLoading(false);
      return;
    }

    const checkSession = async () => {
      try {
        const response = await api.get('/users/me');
        if (response.data?.success && response.data?.data) {
          const userData = response.data.data;
          setUser(userData);
          if (isAuthPage) {
            redirectUserToDashboard(userData.role);
          }
        } else {
          clearUser();
          if (isProtectedPage) {
            router.push('/login');
          }
        }
      } catch (error) {
        clearUser();
        if (isProtectedPage) {
          router.push('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, [pathname, router, isMounted]);

  const isProtectedPage =
    pathname?.includes('/dashboard') ||
    pathname?.includes('/super-admin') ||
    pathname?.includes('/admin') ||
    pathname?.includes('/staff');

  // If restoring session and it's a protected page, show loading spinner
  if (loading && isProtectedPage) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Activity className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Restoring session...</p>
      </div>
    );
  }

  return <>{children}</>;
}
