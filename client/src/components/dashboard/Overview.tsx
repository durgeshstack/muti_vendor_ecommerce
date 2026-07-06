import React from 'react';
import { Users, ShoppingBag } from 'lucide-react';
import { Shop } from '@/lib/types';

interface OverviewProps {
  shop: Shop | null;
  staffCount: number;
}

export default function Overview({ shop, staffCount }: OverviewProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-primary">Store Dashboard</span>
          <h1 className="text-3xl font-black tracking-tight mt-1">Workspace Overview</h1>
        </div>
        {shop && (
          <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs font-black rounded-full border border-emerald-100 dark:border-emerald-900/50 uppercase">
            {shop.status}
          </span>
        )}
      </div>

      {/* Stat boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-primary rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Staff Directory</h3>
            <span className="text-3xl font-bold">{staffCount}</span>
            <p className="text-[10px] text-slate-500 mt-1">Authorized store workers</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 bg-violet-50 dark:bg-violet-950/20 text-violet-600 dark:text-violet-400 rounded-xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Catalog Listings</h3>
            <span className="text-3xl font-bold">0</span>
            <p className="text-[10px] text-slate-500 mt-1">Active store items</p>
          </div>
        </div>
      </div>

      {/* Shop Branding overview */}
      {shop && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-black tracking-tight">Active Tenant Workspace</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="space-y-1">
              <span className="block text-[10px] uppercase font-bold text-slate-400">Shop Name</span>
              <p className="text-sm font-bold">{shop.shop_name}</p>
            </div>
            <div className="space-y-1">
              <span className="block text-[10px] uppercase font-bold text-slate-400">Primary Domain</span>
              <p className="text-sm font-semibold">{shop.domain || shop.subdomain}</p>
            </div>
            <div className="space-y-1">
              <span className="block text-[10px] uppercase font-bold text-slate-400">Corporate Email</span>
              <p className="text-sm font-semibold">{shop.email}</p>
            </div>
          </div>

          <div className="border-t border-border pt-4 mt-2">
            <span className="block text-[10px] uppercase font-bold text-slate-400 mb-2">Workspace Logos</span>
            <div className="flex gap-6 items-center">
              {shop.logo_small && <img src={shop.logo_small} alt="logo small" className="h-10 w-auto object-contain bg-white p-1 border rounded-lg" />}
              {shop.logo_medium && <img src={shop.logo_medium} alt="logo medium" className="h-12 w-auto object-contain bg-white p-1 border rounded-lg" />}
              {shop.logo_large && <img src={shop.logo_large} alt="logo large" className="h-14 w-auto object-contain bg-white p-1 border rounded-lg" />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
