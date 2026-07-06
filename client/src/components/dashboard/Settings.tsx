import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Shop, ShopLogoFilesState } from '@/lib/types';
import { FileImage, Activity, Pencil, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const storeSettingsSchema = z.object({
  shop_name: z.string().min(2, 'Shop name must be at least 2 characters'),
  address: z.string().min(1, 'Address is required'),
  phone: z.string().min(1, 'Phone is required'),
  email: z.string().email('Please enter a valid shop email address'),
  domain: z.string().optional().or(z.literal('')),
  subdomain: z.string().optional().or(z.literal('')),
});

type StoreSettingsInputs = z.infer<typeof storeSettingsSchema>;

interface SettingsProps {
  shop: Shop | null;
}

export default function Settings({ shop }: SettingsProps) {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const [logos, setLogos] = useState<ShopLogoFilesState>({
    logo_small: null,
    logo_medium: null,
    logo_large: null,
  });

  const {
    register: registerSettings,
    handleSubmit: handleSubmitSettings,
    setValue: setSettingsValue,
    formState: { errors: settingsErrors },
  } = useForm<StoreSettingsInputs>({
    resolver: zodResolver(storeSettingsSchema),
  });

  useEffect(() => {
    if (shop) {
      setSettingsValue('shop_name', shop.shop_name);
      setSettingsValue('email', shop.email);
      setSettingsValue('phone', shop.phone);
      setSettingsValue('address', shop.address);
      setSettingsValue('domain', shop.domain || '');
      setSettingsValue('subdomain', shop.subdomain ? shop.subdomain.split('.')[0] : '');
    }
  }, [shop, setSettingsValue]);

  const updateShopMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      if (!user?.shop_id) throw new Error('No shop ID found');
      const response = await api.patch(`/v1/shops/${user.shop_id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-shop', user?.shop_id] });
      setLogos({ logo_small: null, logo_medium: null, logo_large: null });
      alert('Shop branding and settings updated successfully!');
    },
  });

  const handleLogoChange = (field: keyof ShopLogoFilesState, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setLogos((prev) => ({ ...prev, [field]: e.target.files![0] }));
    }
  };

  const onSettingsSubmit = (data: StoreSettingsInputs) => {
    const formData = new FormData();
    formData.append('shop_name', data.shop_name);
    formData.append('address', data.address);
    formData.append('phone', data.phone);
    formData.append('email', data.email);
    if (data.domain) formData.append('domain', data.domain);
    if (data.subdomain) formData.append('subdomain', data.subdomain);

    if (logos.logo_small) formData.append('logo_small', logos.logo_small);
    if (logos.logo_medium) formData.append('logo_medium', logos.logo_medium);
    if (logos.logo_large) formData.append('logo_large', logos.logo_large);

    updateShopMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-primary">Tenant Config</span>
        <h1 className="text-3xl font-black tracking-tight mt-1">Store Branding</h1>
      </div>

      <div className="bg-card border border-border rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <form onSubmit={handleSubmitSettings(onSettingsSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-slate-400">Shop Name</label>
              <input
                type="text"
                {...registerSettings('shop_name')}
                maxLength={150}
                className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold"
                placeholder="Sunset Bakery"
              />
              {settingsErrors.shop_name && <p className="text-danger text-xs mt-1 font-semibold">{settingsErrors.shop_name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-slate-400">Corporate Email</label>
              <input
                type="email"
                {...registerSettings('email')}
                className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold"
                placeholder="shop@brand.com"
              />
              {settingsErrors.email && <p className="text-danger text-xs mt-1 font-semibold">{settingsErrors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-slate-400">Phone</label>
              <input
                type="text"
                {...registerSettings('phone')}
                maxLength={10}
                className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold"
                placeholder="e.g. 9876543210"
              />
              {settingsErrors.phone && <p className="text-danger text-xs mt-1 font-semibold">{settingsErrors.phone.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-slate-400">Address</label>
              <input
                type="text"
                {...registerSettings('address')}
                className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold"
                placeholder="123 Store Lane, City"
              />
              {settingsErrors.address && <p className="text-danger text-xs mt-1 font-semibold">{settingsErrors.address.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-slate-400">Custom Domain</label>
              <input
                type="text"
                {...registerSettings('domain')}
                className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold"
                placeholder="sunsetbakery.com"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-slate-400">Subdomain Slug</label>
              <input
                type="text"
                {...registerSettings('subdomain')}
                className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-semibold"
                placeholder="sunsetbakery"
              />
            </div>
          </div>

          {/* Logo Selectors */}
          <div className="space-y-3 pt-4 border-t border-border">
            <label className="block text-xs font-bold uppercase text-slate-400">Replace Store Logos</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-dashed border-border hover:border-primary/50 rounded-2xl p-4 text-center cursor-pointer relative">
                <input type="file" accept="image/*" onChange={(e) => handleLogoChange('logo_small', e)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                <FileImage className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <span className="block text-xs font-bold">Small Logo (Mobile)</span>
                <span className="text-[10px] text-slate-500 block truncate mt-1">{logos.logo_small ? logos.logo_small.name : 'Keep current logo'}</span>
              </div>

              <div className="border border-dashed border-border hover:border-primary/50 rounded-2xl p-4 text-center cursor-pointer relative">
                <input type="file" accept="image/*" onChange={(e) => handleLogoChange('logo_medium', e)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                <FileImage className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <span className="block text-xs font-bold">Medium Logo (Tablet)</span>
                <span className="text-[10px] text-slate-500 block truncate mt-1">{logos.logo_medium ? logos.logo_medium.name : 'Keep current logo'}</span>
              </div>

              <div className="border border-dashed border-border hover:border-primary/50 rounded-2xl p-4 text-center cursor-pointer relative">
                <input type="file" accept="image/*" onChange={(e) => handleLogoChange('logo_large', e)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                <FileImage className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <span className="block text-xs font-bold">Large Logo (Desktop)</span>
                <span className="text-[10px] text-slate-500 block truncate mt-1">{logos.logo_large ? logos.logo_large.name : 'Keep current logo'}</span>
              </div>
            </div>
          </div>

          {updateShopMutation.isError && (
            <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-100 text-danger rounded-2xl text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{(updateShopMutation.error as any)?.response?.data?.message || updateShopMutation.error.message}</span>
            </div>
          )}

          <div className="pt-4 border-t border-border">
            <button
              type="submit"
              disabled={updateShopMutation.isPending}
              className="w-full py-4 bg-primary hover:bg-primary-hover text-white font-bold rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm"
            >
              {updateShopMutation.isPending ? (
                <Activity className="w-4 h-4 animate-spin" />
              ) : (
                <Pencil className="w-4 h-4" />
              )}
              <span>Save Workspace Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
