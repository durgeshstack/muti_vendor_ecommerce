'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuthStore, UserState } from '@/store/authStore';
import { useShopStore } from '@/store/shopStore';
import { Mail, Lock, Activity, AlertCircle, Store, Sparkles } from 'lucide-react';
import { DASHBOARD_MAP, ROLES } from '@/lib/contant';
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginInputs = z.infer<typeof loginSchema>;

interface LoginResponse {
  success: boolean;
  message: string;
  data: UserState;
}

const formatDomainName = (dom: string) => {
  if (!dom || dom === 'platform') return 'AURORA SKY';
  return dom
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export default function LoginPage({
  params,
}: {
  params: Promise<{ domain: string }> | { domain: string };
}) {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);
  const setShopData = useShopStore((state) => state.setShopData);
  const shopData = useShopStore((state) => state.shopData);
  const [resolvedDomain, setResolvedDomain] = React.useState('');
  React.useEffect(() => {
    const resolveParams = async () => {
      const resolved = 'then' in params ? await params : params;
      const domain = resolved.domain;
      setResolvedDomain(domain);

      if (domain && domain !== 'platform') {
        try {
          const response = await api.get(`/v1/shops/resolve?domain=${domain}`);
          if (response.data?.success && response.data?.data) {
            setShopData(response.data.data);
          }
        } catch (error) {
          console.error("Could not fetch shop branding");
        }
      }
    };
    resolveParams();
  }, [params]);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<LoginInputs>({
    resolver: zodResolver(loginSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: LoginInputs) => {
      const response = await api.post<LoginResponse>('/users/login', data);
      return response.data.data;
    },
    onSuccess: (user) => {
      if (resolvedDomain === 'platform') {
        if (user.role !== 'super_admin') {
          clearUser();
          setError('root', {
            type: 'manual',
            message: 'Access denied. Only platform Super Admins can log in here.',
          });
          return;
        }
        setUser(user);
        router.push(DASHBOARD_MAP[ROLES.SUPER_ADMIN]);

      } else {
        if (user.role === 'super_admin') {
          clearUser();
          setError('root', {
            type: 'manual',
            message: 'Super Admins must log in through the main platform.',
          });
          return;
        }
        if (user.role === 'customer') {
          clearUser();
          setError('root', {
            type: 'manual',
            message: 'Customer login is currently disabled.',
          });
          return;
        }
        
        setUser(user);
        if (user.role === 'admin') {
          router.push('/admin');
        } else if (user.role === 'staff') {
          router.push('/staff');
        }
      }
    },
  });

  const onSubmit = (data: LoginInputs) => {
    clearErrors();
    mutation.mutate(data);
  };

  const domainName = formatDomainName(resolvedDomain);

  return (
    <div className="min-h-screen md:min-h-0 w-full flex flex-col md:flex-row bg-[#05070e] md:h-screen md:overflow-hidden selection:bg-indigo-500/30">
      
      {/* Left Form Panel */}
      <div className="w-full md:w-[50%] lg:w-[45%] xl:w-[40%] md:h-full md:overflow-y-auto no-scrollbar relative flex flex-col z-10 border-r border-white/5 bg-[#05070e]/80 backdrop-blur-3xl">
        
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-indigo-500/10 rounded-full mix-blend-screen filter blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-fuchsia-500/10 rounded-full mix-blend-screen filter blur-[100px] pointer-events-none" />

        <div className="flex-1 w-full flex flex-col justify-center p-6 md:p-10 lg:p-12 relative z-10">
          <div className="w-full max-w-[400px] mx-auto">
            
            <div className="mb-10">
              <Link href="/" className="inline-flex items-center gap-3 group">
                {shopData?.logo_small ? (
                  <img
                    src={shopData.logo_small}
                    alt={domainName}
                    className="w-10 h-10 rounded-2xl object-cover shadow-[0_0_20px_rgba(79,70,229,0.3)] border border-white/10 group-hover:scale-105 transition-all"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.3)] group-hover:scale-105 transition-all">
                    <Store className="w-5 h-5 text-white" />
                  </div>
                )}
                <span className="text-xl font-extrabold tracking-tight text-white uppercase bg-clip-text group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-400 transition-all">
                  {domainName}
                </span>
              </Link>
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="mb-8">
                <h2 className="text-3xl font-black text-white tracking-tight mb-2">Welcome Back</h2>
                <p className="text-slate-400 text-sm font-medium">Log in to your {domainName} account.</p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                    <input
                      type="email"
                      {...register('email')}
                      className="w-full pl-11 pr-4 py-3.5 bg-[#0a0d16] border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium text-white text-sm placeholder:text-slate-600 shadow-inner"
                      placeholder="john@example.com"
                    />
                  </div>
                  {errors.email && (
                    <p className="flex items-center gap-1.5 text-red-400 text-xs mt-2 font-semibold pl-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest pl-1">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                    <input
                      type="password"
                      {...register('password')}
                      className="w-full pl-11 pr-32 py-3.5 bg-[#0a0d16] border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium text-white text-sm placeholder:text-slate-600 shadow-inner"
                      placeholder="••••••••"
                    />
                    <Link
                      href="forget-password"
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] text-indigo-400 hover:text-indigo-300 font-bold transition-colors"
                    >
                      Forgot?
                    </Link>
                  </div>
                  {errors.password && (
                    <p className="flex items-center gap-1.5 text-red-400 text-xs mt-2 font-semibold pl-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {(mutation.isError || errors.root) && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-sm font-semibold flex items-start gap-3 backdrop-blur-md">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      {errors.root?.message ||
                        (mutation.error instanceof Error
                          ? mutation.error.message
                          : 'Invalid credentials. Please verify your details.')}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 py-1">
                  <div className="relative flex items-start">
                    <input
                      type="checkbox"
                      id="remember-me"
                      className="peer h-4 w-4 appearance-none rounded-md border border-white/20 bg-white/5 checked:bg-indigo-500 checked:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer"
                    />
                    <svg className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <label htmlFor="remember-me" className="text-xs font-semibold text-slate-400 cursor-pointer select-none">
                    Keep me signed in
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="w-full py-4 mt-2 bg-white text-[#05070e] font-black rounded-2xl transition-all hover:bg-slate-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 text-sm shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.25)]"
                >
                  {mutation.isPending ? (
                    <>
                      <Activity className="w-5 h-5 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <span>Sign In</span>
                  )}
                </button>
              </form>

              <div className="text-center mt-10 pt-6 border-t border-white/10">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
                >
                  <span>Return to Storefront</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Art Panel */}
      <div className="hidden md:flex md:w-[50%] lg:w-[55%] xl:w-[60%] relative items-center justify-center bg-[#0a0d16] overflow-hidden md:h-full">
        {/* Dynamic Abstract Art using gradients and blurs instead of an image for a more premium modern feel */}
        <div className="absolute inset-0 w-full h-full">
          <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-indigo-600/30 rounded-full blur-[120px] mix-blend-screen animate-pulse duration-10000" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-blue-600/20 rounded-full blur-[120px] mix-blend-screen" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100%] h-[100%] border border-white/5 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] border border-white/5 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] border border-white/5 rounded-full" />
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gradient-to-bl from-indigo-500 via-blue-500 to-cyan-500 rounded-full blur-2xl opacity-60 mix-blend-screen" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-white rounded-full blur-md opacity-20 mix-blend-overlay" />
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-[#05070e] via-[#05070e]/40 to-transparent pointer-events-none" />
        
        <div className="absolute bottom-16 left-16 right-16 z-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 border border-white/20 rounded-full text-[10px] font-bold text-white uppercase tracking-widest backdrop-blur-md mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Secure Cloud Access</span>
          </div>
          <h3 className="text-4xl lg:text-5xl font-black tracking-tight text-white mb-4 leading-tight">
            Seamless Connectivity.<br />Unified Data.
          </h3>
          <p className="text-slate-300 text-base max-w-lg font-medium leading-relaxed">
            Manage your store, track inventory, and scale your cloud services from a unified, isolated environment.
          </p>
        </div>
      </div>
    </div>
  );
}
