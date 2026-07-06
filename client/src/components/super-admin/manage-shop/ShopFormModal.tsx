import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Building, FileImage, AlertTriangle, Activity, PlusCircle, Shield } from "lucide-react";
import { api } from "@/lib/api";
import DropzoneFileUpload from "@/components/ui/DropzoneFileUpload";

// 1. Zod Validation Schema defined right here
const shopSchema = z.object({
  shop_name: z.string().min(1, "Shop Name is required").max(150),
  email: z.email("Invalid corporate email address"),
  phone: z.string().length(10, "Phone number must be exactly 10 digits"),
  address: z.string().min(1, "Physical address registry is required"),
  domain: z.string().optional(),
  subdomain: z.string().optional(),
});

type ShopFormInputs = z.infer<typeof shopSchema>;

// Only pass control properties from the parent layout
interface ShopFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  action: "add" | "edit" | null;
  selectedId: string | null;
}

export default function ShopFormModal({ isOpen, onClose, action, selectedId }: ShopFormModalProps) {
  const queryClient = useQueryClient();
  
  // Local File States
  const [logos, setLogos] = useState<Record<string, File | null>>({
    logo_small: null,
    logo_medium: null,
    logo_large: null,
  });
  const [logoErrors, setLogoErrors] = useState<Record<string, string>>({});

  // 2. React Hook Form instantiation
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ShopFormInputs>({
    resolver: zodResolver(shopSchema),
  });

  // 3. Query: Fetch active data ONLY if editing
  const { data: shopDetails, isLoading: isLoadingDetails } = useQuery({
    queryKey: ["shop", selectedId],
    queryFn: async () => {
      const response = await api.get(`/v1/shops/${selectedId}`);
      return response.data.data;
    },
    enabled: isOpen && action === "edit" && !!selectedId,
  });

  // Pre-fill form values dynamically
  useEffect(() => {
    if (action === "edit" && shopDetails) {
      setValue("shop_name", shopDetails.shop_name);
      setValue("email", shopDetails.email);
      setValue("phone", shopDetails.phone);
      setValue("address", shopDetails.address);
      setValue("domain", shopDetails.domain || "");
      setValue("subdomain", shopDetails.subdomain ? shopDetails.subdomain.split(".")[0] : "");
    } else if (action === "add" || !isOpen) {
      reset();
      setLogos({ logo_small: null, logo_medium: null, logo_large: null });
      setLogoErrors({});
    }
  }, [action, shopDetails, isOpen, setValue, reset]);

  // 4. Mutations managed locally
  const shopMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      if (action === "add") {
        return api.post("/v1/shops", formData, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        return api.patch(`/v1/shops/${selectedId}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops"] });
      onClose();
    },
  });


  // 5. Submit validation handler
  const onSubmit = (data: ShopFormInputs) => {
    const formData = new FormData();
    formData.append("shop_name", data.shop_name);
    formData.append("address", data.address);
    formData.append("phone", data.phone);
    formData.append("email", data.email);
    if (data.domain) formData.append("domain", data.domain);
    if (data.subdomain) formData.append("subdomain", data.subdomain);

    if (action === "add") {
      let missing = false;
      const newErrors: Record<string, string> = {};
      ["logo_small", "logo_medium", "logo_large"].forEach((k) => {
        if (!logos[k]) {
          newErrors[k] = "File is required.";
          missing = true;
        }
      });
      if (missing) {
        setLogoErrors(newErrors);
        return;
      }
      setLogoErrors({});
      formData.append("logo_small", logos.logo_small as Blob);
      formData.append("logo_medium", logos.logo_medium as Blob);
      formData.append("logo_large", logos.logo_large as Blob);
    } else if (action === "edit") {
      if (logos.logo_small) formData.append("logo_small", logos.logo_small as Blob);
      if (logos.logo_medium) formData.append("logo_medium", logos.logo_medium as Blob);
      if (logos.logo_large) formData.append("logo_large", logos.logo_large as Blob);
    }

    shopMutation.mutate(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
<DialogContent className="w-[95vw] sm:max-w-4xl bg-card border border-border rounded-3xl shadow-2xl focus-visible:outline-none h-[95vh] sm:h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="flex flex-row items-center justify-between border-b border-border p-6 md:px-8 md:py-6 shrink-0 bg-background/50 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/20 text-primary rounded-xl">
              <Building className="w-5 h-5" />
            </div>
            <DialogTitle className="text-lg font-black text-foreground">
              {action === "add" ? "Register New Shop Workspace" : "Update Shop Workspace"}
            </DialogTitle>
          </div>
        </DialogHeader>

        {isLoadingDetails && action === "edit" ? (
          <div className="text-center py-12 flex-1 flex flex-col items-center justify-center">
            <Activity className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
            <p className="text-sm text-slate-500">Loading shop profile records...</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 md:p-8 no-scrollbar bg-card/50">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Shop Name */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Shop Name</label>
                  <input type="text" {...register("shop_name")} placeholder="e.g. Sunset Bakery" className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium text-sm text-foreground shadow-sm" />
                  {errors.shop_name && <p className="text-destructive text-xs mt-1 font-semibold">{errors.shop_name.message}</p>}
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Corporate Email</label>
                  <input type="email" {...register("email")} placeholder="shop@brand.com" className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium text-sm text-foreground shadow-sm" />
                  {errors.email && <p className="text-destructive text-xs mt-1 font-semibold">{errors.email.message}</p>}
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Phone</label>
                  <input type="text" {...register("phone")} placeholder="e.g. 9876543210" className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium text-sm text-foreground shadow-sm" />
                  {errors.phone && <p className="text-destructive text-xs mt-1 font-semibold">{errors.phone.message}</p>}
                </div>

                {/* Address */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Address</label>
                  <input type="text" {...register("address")} placeholder="123 Store Lane, City" className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium text-sm text-foreground shadow-sm" />
                  {errors.address && <p className="text-destructive text-xs mt-1 font-semibold">{errors.address.message}</p>}
                </div>

                {/* Custom Domain */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Custom Domain (Optional)</label>
                  <input type="text" {...register("domain")} placeholder="e.g. sunsetbakery.com" className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium text-sm text-foreground shadow-sm" />
                </div>

                {/* Subdomain Slug */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Subdomain Slug (Optional)</label>
                  <input type="text" {...register("subdomain")} placeholder="e.g. sunsetbakery" className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium text-sm text-foreground shadow-sm" />
                </div>
              </div>

              {/* Logo Layout */}
              <div className="space-y-3 pt-6 border-t border-border">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Shop Branding Logos</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {["logo_small", "logo_medium", "logo_large"].map((f) => (
                    <DropzoneFileUpload
                      key={f}
                      name={f}
                      label={f.replace("_", " ")}
                      value={logos[f] || (action === "edit" && shopDetails ? shopDetails[f] : null)}
                      onChange={(file) => setLogos((prev) => ({ ...prev, [f]: file }))}
                      errors={logoErrors}
                      setErrors={setLogoErrors}
                      required={action === "add"}
                      allowTypes={{ "image/jpeg": [], "image/png": [], "image/webp": [] }}
                    />
                  ))}
                </div>
              </div>

              {shopMutation.isError && (
                <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 text-destructive rounded-2xl text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{(shopMutation.error as any)?.response?.data?.message || "Failed to process the requested setup adjustments."}</span>
                </div>
              )}

              {action === "add" && (
                <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50 text-amber-700 dark:text-amber-400 rounded-2xl text-xs font-medium space-y-1">
                  <p className="font-bold flex items-center gap-1.5"><Shield className="w-4 h-4 text-amber-500" /><span>Important Notice</span></p>
                  <p>Deploying this tenant shop will automatically provision a **Shop Admin User** inside the database with default password: <code className="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded font-black">admin123</code>.</p>
                </div>
              )}
            </form>
          </div>
        )}
        
        {/* Fixed Footer */}
        <div className="flex gap-4 p-6 border-t border-border shrink-0 bg-background/50 backdrop-blur-md">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1 py-5 rounded-2xl text-sm shadow-sm">
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={shopMutation.isPending} className="flex-1 py-5 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-md">
            {shopMutation.isPending ? <Activity className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
            <span>{action === "add" ? "Deploy Tenant Shop" : "Save Changes"}</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}