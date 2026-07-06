import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { useAuthStore, UserState } from '@/store/authStore';
import { Users, UserPlus, X, Activity, PlusCircle, AlertTriangle } from 'lucide-react';
import { useUpdateQueryParams } from '@/hooks/useUpdateQueryParams';

const createStaffSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters long'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

type CreateStaffInputs = z.infer<typeof createStaffSchema>;

interface StaffManageProps {
  action: string | null;
}

export default function StaffManage({ action }: StaffManageProps) {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const setQueryParams = useUpdateQueryParams();

  const { data: allUsers = [], isLoading: isLoadingUsers } = useQuery<UserState[]>({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await api.get('/users');
      return response.data.data || [];
    },
    enabled: !!user && user.role === 'admin',
  });

  const shopStaff = allUsers.filter((u) => u.shop_id === user?.shop_id && u.role === 'staff');

  const {
    register: registerStaff,
    handleSubmit: handleSubmitStaff,
    reset: resetStaff,
    formState: { errors: staffErrors },
  } = useForm<CreateStaffInputs>({
    resolver: zodResolver(createStaffSchema),
  });

  const createStaffMutation = useMutation({
    mutationFn: async (data: CreateStaffInputs) => {
      const payload = {
        ...data,
        role: 'staff',
        shop_id: user?.shop_id,
      };
      await api.post('/users', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setQueryParams({ action: null });
      resetStaff();
    },
  });

  const onStaffSubmit = (data: CreateStaffInputs) => {
    createStaffMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-primary">Access Management</span>
          <h1 className="text-3xl font-black tracking-tight mt-1">Staff Directory</h1>
        </div>

        {!action && (
          <button
            onClick={() => setQueryParams({ action: 'add-staff' })}
            className="flex items-center gap-2 px-5 py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-2xl transition-all hover:scale-[1.02] text-xs shadow-lg"
          >
            <UserPlus className="w-4 h-4" />
            <span>Authorize Staff</span>
          </button>
        )}
      </div>

      {action === 'add-staff' ? (
        <div className="bg-card border border-border rounded-3xl p-6 md:p-8 max-w-lg shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h2 className="text-lg font-black flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary" />
              <span>Provision Staff Account</span>
            </h2>
            <button
              onClick={() => setQueryParams({ action: null })}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmitStaff(onStaffSubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase text-slate-400">Full Name</label>
              <input
                type="text"
                {...registerStaff('name')}
                className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold"
                placeholder="John Doe"
              />
              {staffErrors.name && <p className="text-danger text-xs mt-1 font-semibold">{staffErrors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase text-slate-400">Email Address</label>
              <input
                type="email"
                {...registerStaff('email')}
                className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold"
                placeholder="worker@company.com"
              />
              {staffErrors.email && <p className="text-danger text-xs mt-1 font-semibold">{staffErrors.email.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase text-slate-400">Access Password</label>
              <input
                type="password"
                {...registerStaff('password')}
                className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold"
                placeholder="••••••••"
              />
              {staffErrors.password && <p className="text-danger text-xs mt-1 font-semibold">{staffErrors.password.message}</p>}
            </div>

            {createStaffMutation.isError && (
              <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-100 text-danger rounded-2xl text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{(createStaffMutation.error as any)?.response?.data?.message || createStaffMutation.error.message}</span>
              </div>
            )}

            <div className="flex gap-4 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setQueryParams({ action: null })}
                className="flex-1 py-3 border border-border hover:bg-slate-100 font-bold rounded-2xl text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createStaffMutation.isPending}
                className="flex-1 py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2"
              >
                {createStaffMutation.isPending ? (
                  <Activity className="w-4 h-4 animate-spin" />
                ) : (
                  <PlusCircle className="w-4 h-4" />
                )}
                <span>Create Staff</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
          {isLoadingUsers ? (
            <div className="text-center py-12">
              <Activity className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
              <p className="text-slate-500 font-medium">Fetching registry...</p>
            </div>
          ) : shopStaff.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Users className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">No Staff Configured</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Authorize workers to help manage inventory and complete buyer invoices.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-border text-slate-400 uppercase text-[10px] tracking-wider font-black">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Full Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm font-semibold">
                {shopStaff.map((staff) => (
                  <tr key={staff.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-slate-400">#{staff.id}</td>
                    <td className="px-6 py-4 text-slate-900 dark:text-slate-100">{staff.name}</td>
                    <td className="px-6 py-4">{staff.email}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 rounded-full text-[10px] uppercase font-black">
                        {staff.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
