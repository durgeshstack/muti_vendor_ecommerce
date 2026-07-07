import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Activity, PlusCircle, Bookmark, AlertTriangle } from "lucide-react";
import { api } from "@/lib/api";
import DropzoneFileUpload from "@/components/ui/DropzoneFileUpload";

const brandSchema = z.object({
  name: z.string().min(2, "Brand Name must be at least 2 characters").max(150),
});

type BrandFormInputs = z.infer<typeof brandSchema>;

interface BrandFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  action: "add" | "edit" | null;
  selectedId: string | null;
}

export default function BrandFormModal({ isOpen, onClose, action, selectedId }: BrandFormModalProps) {
  const queryClient = useQueryClient();
  
  const [logo, setLogo] = useState<File | null>(null);
  const [logoError, setLogoError] = useState<Record<string, string>>({});

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<BrandFormInputs>({
    resolver: zodResolver(brandSchema),
  });

  const { data: brandDetails, isLoading: isLoadingDetails } = useQuery({
    queryKey: ["brand", selectedId],
    queryFn: async () => {
      const response = await api.get(`/v1/brands/${selectedId}`);
      return response.data.data;
    },
    enabled: isOpen && action === "edit" && !!selectedId,
  });

  useEffect(() => {
    if (action === "edit" && brandDetails) {
      setValue("name", brandDetails.name);
    } else if (action === "add" || !isOpen) {
      reset();
      setLogo(null);
      setLogoError({});
    }
  }, [action, brandDetails, isOpen, setValue, reset]);

  const brandMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      if (action === "add") {
        return api.post("/v1/brands", formData, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        return api.patch(`/v1/brands/${selectedId}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      onClose();
    },
  });

  const onSubmit = (data: BrandFormInputs) => {
    const formData = new FormData();
    formData.append("name", data.name);
    
    if (logo) {
      formData.append("logo", logo);
    }

    brandMutation.mutate(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[95vw] sm:max-w-2xl bg-card border border-border rounded-3xl shadow-2xl focus-visible:outline-none flex flex-col p-0 overflow-hidden">
        <DialogHeader className="flex flex-row items-center justify-between border-b border-border p-6 md:px-8 md:py-6 shrink-0 bg-background/50 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/20 text-primary rounded-xl">
              <Bookmark className="w-5 h-5" />
            </div>
            <DialogTitle className="text-lg font-black text-foreground">
              {action === "add" ? "Create New Brand" : "Update Brand"}
            </DialogTitle>
          </div>
        </DialogHeader>

        {isLoadingDetails && action === "edit" ? (
          <div className="text-center py-12 flex-1 flex flex-col items-center justify-center">
            <Activity className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
            <p className="text-sm text-slate-500">Loading brand details...</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 md:p-8 no-scrollbar bg-card/50">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Brand Name</label>
                <input 
                  type="text" 
                  {...register("name")} 
                  placeholder="e.g. Nike, Apple, Acme Inc." 
                  className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium text-sm text-foreground shadow-sm" 
                />
                {errors.name && <p className="text-destructive text-xs mt-1 font-semibold">{errors.name.message}</p>}
              </div>

              <div className="space-y-3 pt-4 border-t border-border">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Brand Logo</label>
                <DropzoneFileUpload
                  name="logo"
                  label="Upload Logo"
                  value={logo || (action === "edit" && brandDetails ? brandDetails.logo : null)}
                  onChange={(file) => setLogo(file)}
                  errors={logoError}
                  setErrors={setLogoError}
                  required={false}
                  allowTypes={{ "image/jpeg": [], "image/png": [], "image/webp": [], "image/svg+xml": [] }}
                />
              </div>

              {brandMutation.isError && (
                <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 text-destructive rounded-2xl text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{(brandMutation.error as any)?.response?.data?.message || "Failed to process the request."}</span>
                </div>
              )}
            </form>
          </div>
        )}
        
        <div className="flex gap-4 p-6 border-t border-border shrink-0 bg-background/50 backdrop-blur-md">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1 py-5 rounded-2xl text-sm shadow-sm">
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={brandMutation.isPending} className="flex-1 py-5 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-md">
            {brandMutation.isPending ? <Activity className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
            <span>{action === "add" ? "Create Brand" : "Save Changes"}</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
