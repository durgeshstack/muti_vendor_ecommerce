import React from "react";
import { useQuery } from "@tanstack/react-query";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Store, Building, Mail, Phone, MapPin, Globe, FileText, Activity } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ShopViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedId: string | null;
}

export default function ShopViewModal({ isOpen, onClose, selectedId }: ShopViewModalProps) {
  
  // Fetch shop details inside the modal component only when it is open
  const { data: shopDetails, isLoading } = useQuery({
    queryKey: ["shop", selectedId],
    queryFn: async () => {
      const response = await api.get(`/v1/shops/${selectedId}`);
      return response.data.data;
    },
    enabled: isOpen && !!selectedId,
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[95vw] sm:max-w-6xl w-3/4 bg-card border border-border rounded-3xl shadow-2xl focus-visible:outline-none max-h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="border-b border-border p-6 md:p-8 shrink-0 bg-background/50 backdrop-blur-md">
          <DialogTitle className="text-xl font-black flex items-center gap-2 text-foreground">
            <Store className="w-5 h-5 text-primary" />
            <span>Workspace Specification</span>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 no-scrollbar bg-card/50">
          {isLoading ? (
            <div className="text-center py-12 flex flex-col items-center justify-center h-full">
              <Activity className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
              <p className="text-slate-500 font-medium">Fetching profile details...</p>
            </div>
          ) : shopDetails ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Main Details Section */}
              <div className="lg:col-span-2 space-y-6">
                {/* Contact Information */}
                <div className="bg-background border border-border p-6 rounded-2xl space-y-4 shadow-sm">
                  <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Shop Contact & Address</h3>
                  <div className="space-y-3 text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-slate-400" />
                      <span><strong>Name:</strong> {shopDetails.shop_name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <span><strong>Email:</strong> {shopDetails.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span><strong>Phone:</strong> {shopDetails.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span><strong>Location:</strong> {shopDetails.address}</span>
                    </div>
                  </div>
                </div>

                {/* Infrastructure Details */}
                <div className="bg-background border border-border p-6 rounded-2xl space-y-4 shadow-sm">
                  <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Domain Infrastructure</h3>
                  <div className="space-y-3 text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-slate-400" />
                      <span>
                        <strong>Subdomain:</strong>{" "}
                        <code className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-primary">
                          {shopDetails.subdomain || "None"}
                        </code>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-slate-400" />
                      <span>
                        <strong>Custom Domain:</strong>{" "}
                        <code className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-foreground">
                          {shopDetails.domain || "Not configured"}
                        </code>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-400" />
                      <span>
                        <strong>Status:</strong>{" "}
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded text-[10px] uppercase font-black",
                            shopDetails.status === "active"
                              ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400"
                              : "bg-red-100 dark:bg-red-950/40 text-red-800 dark:text-red-400"
                          )}
                        >
                          {shopDetails.status}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Branding Images Assets Side Panel */}
              <div className="bg-background border border-border p-6 rounded-2xl space-y-6 flex flex-col justify-between shadow-sm">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b border-border pb-2">
                  Deployed Logo Assets
                </h3>
                
                {["logo_small", "logo_medium", "logo_large"].map((logoKey) => (
                  <div key={logoKey} className="text-center space-y-1.5">
                    <span className="block text-[10px] uppercase font-black tracking-wider text-slate-400">
                      {logoKey.replace("_", " ")}
                    </span>
                    {shopDetails[logoKey] ? (
                      <img
                        src={shopDetails[logoKey]}
                        alt={logoKey}
                        className="h-14 w-auto mx-auto object-contain bg-white dark:bg-slate-800 p-1 border border-border rounded-xl shadow-sm max-w-full"
                      />
                    ) : (
                      <p className="text-xs text-slate-400 font-medium italic">No asset uploaded</p>
                    )}
                  </div>
                ))}
              </div>

            </div>
          ) : (
            <p className="text-center text-slate-400 py-6">Failed to load shop records.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}