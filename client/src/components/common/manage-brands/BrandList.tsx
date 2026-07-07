import DataTable from "@/components/ui/DataTable";
import { useUpdateQueryParams } from "@/hooks/useUpdateQueryParams";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Eye, PlusCircle, Bookmark, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import React, { useState } from "react";

import BrandFormModal from "./BrandFormModal";
import BrandViewModal from "./BrandViewModal";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import { cn } from "@/lib/utils";

const BrandList = () => {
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
    isLoading: isLoadingBrands,
  } = useQuery({
    queryKey: ["brands", search, p, limit],
    queryFn: async () => {
      const response = await api.get("/v1/brands", {
        params: { search, page: p, limit }
      });
      return response.data.data;
    },
    enabled: !!user,
  });

  const brands = queryData?.data || [];
  const totalCount = queryData?.meta?.total || 0;

   const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/v1/brands/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      setDeleteConfirmId(null);
    },
  });

  const columns = [
     
    {
      header: "Action",
      className: "",
      cell: (brand: any) => (
        <div className="flex gap-2">
          {brand.is_global && user?.role !== 'super_admin' ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium px-2 py-1 bg-slate-800 rounded">Global Brand</span>
            </div>
          ) : (
            <>
              <button
                onClick={() => setDeleteConfirmId(brand.id)}
                className="w-8 h-8 flex items-center justify-center rounded border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setQueryParams({ action: "edit", id: String(brand.id) })}
                className="w-8 h-8 flex items-center justify-center rounded border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 transition-colors"
              >
                <Edit className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            onClick={() => setQueryParams({ action: "view", id: String(brand.id) })}
            className="w-8 h-8 flex items-center justify-center rounded border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      ),
    },
    {
      header: "Logo",
      className: "",
      cell: (brand: any) => (
        <div className="flex">
          {brand.logo ? (
            <img
              src={brand.logo}
              alt="logo"
              className="w-8 h-8 rounded-lg object-contain bg-slate-800 border border-border p-0.5"
            />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-border flex items-center justify-center text-xs font-bold text-zinc-500">
              {brand.name.substring(0, 2).toUpperCase()}
            </div>
          )}
        </div>
      ),
    },
    {
      header: "Brand Name",
      className: "",
      cell: (brand: any) => (
        <span className="text-sm text-foreground font-semibold block">
          {brand.name}
        </span>
      ),
    },
    // {
    //   header: "Slug",
    //   className: "",
    //   cell: (brand: any) => (
    //     <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">
    //       {brand.slug}
    //     </span>
    //   ),
    // },
    {
      header: "Scope",
      className: "",
      cell: (brand: any) => (
        <div className="flex">
          <span
            className={cn(
              "inline-flex px-3 py-1 rounded-md text-[10px] uppercase tracking-wider font-bold border",
              brand.is_global
                ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
            )}
          >
            {brand.is_global ? "Global" : "Shop"}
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
            Manage Brands
          </h1>
        </div>
        <Button
          onClick={() => setQueryParams({ action: "add" })}
          className="flex items-center gap-2 px-5 py-3 bg-primary text-white font-bold rounded-2xl transition-all text-xs shadow-lg"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{user?.role === 'super_admin' ? 'Create Global Brand' : 'Create Brand'}</span>
        </Button>
      </div>

    
      <DataTable
        data={brands}
        totalCount={totalCount}
        columns={columns}
        isLoading={isLoadingBrands}
        emptyState={
          <div className="text-center py-16 space-y-4">
            <Bookmark className="w-16 h-16 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-foreground">
              No Brands Registered
            </h3>
            <p className="text-slate-500 max-w-sm mx-auto text-sm">
              Click the button above to add your first brand.
            </p>
          </div>
        }
      />

      <BrandFormModal
        isOpen={action === "add" || action === "edit"}
        onClose={() => setQueryParams({ action: null, id: null })}
        action={action as "add" | "edit" | null}
        selectedId={selectedId}
      />

      <BrandViewModal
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

export default BrandList;
