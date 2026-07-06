import DataTable from "@/components/ui/DataTable";
import { useUpdateQueryParams } from "@/hooks/useUpdateQueryParams";
import { api } from "@/lib/api";
import { Shop } from "@/lib/types";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, Copy, Edit, Eye, Pencil, PlusCircle, RefreshCcw, Shield, Store, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import React, { useState } from "react";
import ShopFormModal from "./ShopFormModal";

import ShopViewModal from "./ShopViewModal";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import { cn } from "@/lib/utils";

const ShopList = () => {
  const { user } = useAuthStore();
  const searchParams = useSearchParams();
  const action = searchParams.get("action") || null; // 'add' | 'edit' | 'view'
  const selectedId = searchParams.get("id") || null;
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const setQueryParams = useUpdateQueryParams();
  const queryClient = useQueryClient();

  const search = searchParams.get("search") || "";
  const p = searchParams.get("p") || "1";
  const limit = searchParams.get("limit") || "10";

  const {
    data: queryData,
    isLoading: isLoadingShops,
    refetch: refetchShops,
  } = useQuery({
    queryKey: ["shops", search, p, limit],
    queryFn: async () => {
      const response = await api.get("/v1/shops", {
        params: { search, page: p, limit }
      });
      return response.data.data;
    },
    enabled: !!user && user.role === "super_admin",
  });

  const shops = queryData?.data || [];
  const totalCount = queryData?.meta?.total || 0;

   const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/v1/shops/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops"] });
      setDeleteConfirmId(null);
    },
  });

  const columns = [
     {
      header: "Action",
      className: "text-center",
      cell: (shop: any) => (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => setDeleteConfirmId(shop.id)}
            className="w-8 h-8 flex items-center justify-center rounded border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setQueryParams({ action: "edit", id: String(shop.id) })}
            className="w-8 h-8 flex items-center justify-center rounded border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 transition-colors"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => setQueryParams({ action: "view", id: String(shop.id) })}
            className="w-8 h-8 flex items-center justify-center rounded border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            className="w-8 h-8 flex items-center justify-center rounded border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10 transition-colors"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>
      ),
    },

    {
      header: "Image",
      className: "text-center",
      cell: (shop: any) => (
        <div className="flex justify-center">
          <img
            src={shop.logo_small || '/placeholder.png'}
            alt="logo"
            className="w-8 h-8 rounded-lg object-contain bg-slate-800 border border-border p-0.5"
          />
        </div>
      ),
    },
    {
      header: "Name",
      className: "text-center",
      cell: (shop: any) => (
        <span className="text-sm text-foreground font-semibold block text-center">
          {shop.shop_name}
        </span>
      ),
    },
    {
      header: "Domain",
      className: "text-center",
      cell: (shop: any) => (
        <span className="text-[11px] text-slate-400 block font-bold text-center uppercase tracking-wider">
          {shop.domain || shop.subdomain}
        </span>
      ),
    },
    {
      header: "Email",
      className: "text-center",
      cell: (shop: any) => (
        <div className="flex items-center justify-center gap-2 group">
          <span className="text-sm font-medium text-slate-300">{shop.email}</span>
          <button onClick={() => navigator.clipboard.writeText(shop.email)} className="text-slate-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100">
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
    {
      header: "Mobile",
      className: "text-center",
      cell: (shop: any) => (
        <div className="flex items-center justify-center gap-2 group">
          <span className="text-sm font-medium text-slate-300">{shop.phone || 'N/A'}</span>
          <button onClick={() => navigator.clipboard.writeText(shop.phone || '')} className="text-slate-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100">
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
    {
      header: "Status",
      className: "text-center",
      cell: (shop: any) => (
        <div className="flex justify-center">
          <span
            className={cn(
              "inline-flex px-3 py-1 rounded-md text-[10px] uppercase tracking-wider font-bold border",
              shop.status === "active" 
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                : "bg-red-500/10 text-red-400 border-red-500/20"
            )}
          >
            {shop.status}
          </span>
        </div>
      ),
    },
   
  ];

  return (
    <div className="space-y-1">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border pb-4 pt-1">
        <div className="">
          <h1 className="text-xl text-foreground font-semibold tracking-tight mt-1">
            Manage Shops
          </h1>
        </div>
        <Button
          onClick={() => setQueryParams({ action: "add" })}
          className="flex items-center gap-2 px-5 py-3 bg-primary text-white font-bold rounded-2xl transition-all text-xs shadow-lg"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create Tenant Shop</span>
        </Button>
      </div>

    
      <DataTable
        data={shops}
        totalCount={totalCount}
        columns={columns}
        isLoading={isLoadingShops}
        emptyState={
          <div className="text-center py-16 space-y-4">
            <Store className="w-16 h-16 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-foreground">
              No Shops Registered
            </h3>
            <p className="text-slate-500 max-w-sm mx-auto text-sm">
              There are no tenant shops provisioned. Click "+ Create Tenant
              Shop" to deploy one!
            </p>
          </div>
        }
      />

      <ShopFormModal
        isOpen={action === "add" || action === "edit"}
        onClose={() => setQueryParams({ action: null, id: null })}
        action={action as "add" | "edit" | null}
        selectedId={selectedId}
      />

      <ShopViewModal
        isOpen={action === "view"}
        onClose={() => setQueryParams({ action: null, id: null })}
        selectedId={selectedId}
      />

      <DeleteConfirmModal
        isOpen={deleteConfirmId !== null}
        onClose={() => setDeleteConfirmId(null)}
        onConfirm={() =>
          deleteConfirmId && deleteMutation.mutate(deleteConfirmId)
        }
        isPending={deleteMutation.isPending}
      />
    </div>
  );
};

export default ShopList;
