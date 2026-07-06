'use client';

import React, { Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Lock, ArrowLeft, Activity, CheckCircle2, AlertCircle } from 'lucide-react';

const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Reset token is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordInputs = z.infer<typeof resetPasswordSchema>;

const LogoIcon = () => (
  <svg className="w-7 h-7" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M17.5 5.5L27 24.5H21.5L16 13.5L10.5 24.5H5L14.5 5.5H17.5Z"
      fill="url(#logo-grad-1)"
    />
    <path
      d="M16 13.5L13 19.5H19L16 13.5Z"
      fill="url(#logo-grad-2)"
    />
    <defs>
      <linearGradient id="logo-grad-1" x1="5" y1="5.5" x2="27" y2="24.5" gradientUnits="userSpaceOnUse">
        <stop stopColor="#3B82F6" />
        <stop offset="1" stopColor="#8B5CF6" />
      </linearGradient>
      <linearGradient id="logo-grad-2" x1="13" y1="13.5" x2="19" y2="19.5" gradientUnits="userSpaceOnUse">
        <stop stopColor="#8B5CF6" />
        <stop offset="1" stopColor="#EC4899" />
      </linearGradient>
    </defs>
  </svg>
);

const formatDomainName = (dom: string) => {
  if (!dom || dom === 'platform') return 'AURORA SKY';
  return dom
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

interface ResetPasswordFormProps {
  domainName: string;
}

function ResetPasswordForm({ domainName }: ResetPasswordFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryToken = searchParams.get('token') || '';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInputs>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: queryToken,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: Omit<ResetPasswordInputs, 'confirmPassword'>) => {
      const response = await api.post('/users/reset-password', {
        token: data.token,
        password: data.password,
      });
      return response.data;
    },
  });

  const onSubmit = (data: ResetPasswordInputs) => {
    mutation.mutate({
      token: data.token,
      password: data.password,
    });
  };

  return (
    <div className="w-full">
      {mutation.isSuccess ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-100">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <h3 className="text-xs font-bold">Password Reset Complete</h3>
              <p className="text-[10px] text-emerald-700 mt-0.5">
                Your password has been successfully updated. All active device sessions have been logged out.
              </p>
            </div>
          </div>

          <Link
            href="login"
            className="w-full py-2.5 bg-gradient-to-r from-blue-700 via-indigo-600 to-fuchsia-600 text-white font-bold rounded-full transition-all hover:opacity-95 text-center text-xs shadow-md block"
          >
            Log In Now
          </Link>
        </div>
      ) : (
        <div>
          <div className="mb-5">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Reset Password</h2>
            <p className="text-slate-500 mt-1 text-xs font-medium">
              Enter your reset token and configure a new password
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Security Token</label>
              <input
                type="text"
                {...register('token')}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-800 text-xs placeholder:text-slate-400"
                placeholder="Enter or paste recovery token"
              />
              {errors.token && (
                <p className="flex items-center gap-1 text-red-500 text-xs mt-1 font-semibold">
                  <AlertCircle className="w-3 h-3" />
                  {errors.token.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">New Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  {...register('password')}
                  className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-800 text-xs placeholder:text-slate-400"
                  placeholder="••••••••"
                />
              </div>
              {errors.password && (
                <p className="flex items-center gap-1 text-red-500 text-xs mt-1 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  {...register('confirmPassword')}
                  className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-800 text-xs placeholder:text-slate-400"
                  placeholder="••••••••"
                />
              </div>
              {errors.confirmPassword && (
                <p className="flex items-center gap-1 text-red-500 text-xs mt-1 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {mutation.isError && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {mutation.error instanceof Error ? mutation.error.message : 'Reset failed. Token might be invalid or expired.'}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full py-2.5 bg-gradient-to-r from-blue-700 via-indigo-600 to-fuchsia-600 text-white font-bold rounded-full transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 text-xs shadow-md"
            >
              {mutation.isPending ? (
                <>
                  <Activity className="w-3.5 h-3.5 animate-spin" />
                  <span>Resetting...</span>
                </>
              ) : (
                <span>Update Password</span>
              )}
            </button>
          </form>

          <div className="text-center mt-5 pt-4 border-t border-slate-100">
            <Link
              href="login"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Log In</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResetPasswordPage({
  params,
}: {
  params: Promise<{ domain: string }> | { domain: string };
}) {
  const [resolvedDomain, setResolvedDomain] = React.useState('');

  React.useEffect(() => {
    const resolveParams = async () => {
      const resolved = 'then' in params ? await params : params;
      setResolvedDomain(resolved.domain);
    };
    resolveParams();
  }, [params]);

  const domainName = formatDomainName(resolvedDomain);

  return (
    <div className="min-h-screen md:min-h-0 w-full flex flex-col md:flex-row bg-[#0b0f19] md:h-screen md:overflow-hidden">
      {/* Left Form Panel */}
      <div className="w-full md:w-[50%] lg:w-[45%] xl:w-[40%] md:h-full md:overflow-y-auto no-scrollbar bg-gradient-to-tr from-[#f5f3ff] via-[#f0f9ff] to-[#fae8ff] relative">
        {/* Dynamic Background Blurs */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000 pointer-events-none" />

        <div className="min-h-screen md:min-h-full w-full flex items-center justify-center p-4 md:p-6 lg:p-8 relative z-10">
          <div className="w-full max-w-md bg-white border border-slate-100 rounded-3xl shadow-xl shadow-slate-100/40 p-6 md:p-8">
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-4">
                <LogoIcon />
                <span className="text-lg font-bold tracking-wider text-slate-800 uppercase">
                  {domainName}
                </span>
              </div>
            </div>

            <Suspense fallback={
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Activity className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
                <p className="text-slate-500 text-xs font-medium">Resolving recovery token...</p>
              </div>
            }>
              <ResetPasswordForm domainName={domainName} />
            </Suspense>
          </div>
        </div>
      </div>

      {/* Right Art Panel */}
      <div className="hidden md:flex md:w-[50%] lg:w-[55%] xl:w-[60%] relative items-center justify-center bg-slate-950 overflow-hidden md:h-full">
        <img
          src="/connectivity_cloud_data.png"
          alt="Connectivity and Cloud Data"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent pointer-events-none" />
        <div className="absolute bottom-12 left-12 right-12 z-20">
          <h3 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white mb-2">
            Protect Your Digital Identity
          </h3>
          <p className="text-slate-300 text-sm max-w-md font-medium">
            Configuring a strong, unique password ensures your isolated store environment remains secure and compliant.
          </p>
        </div>
      </div>
    </div>
  );
}
