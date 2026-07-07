import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Activity, Bookmark, Link, MapPin, Phone, Mail, Calendar, Hash } from "lucide-react";
import { api } from "@/lib/api";

interface BrandViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedId: string | null;
}

export default function BrandViewModal({ isOpen, onClose, selectedId }: BrandViewModalProps) {
  const { data: brandDetails, isLoading } = useQuery({
    queryKey: ["brand", selectedId],
    queryFn: async () => {
      const response = await api.get(`/v1/brands/${selectedId}`);
      return response.data.data;
    },
    enabled: isOpen && !!selectedId,
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[95vw] sm:max-w-xl bg-card border border-border rounded-3xl shadow-2xl focus-visible:outline-none flex flex-col p-0 overflow-hidden">
        <DialogHeader className="flex flex-row items-center justify-between border-b border-border p-6 md:px-8 md:py-6 shrink-0 bg-background/50 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl">
              <Bookmark className="w-5 h-5" />
            </div>
            <DialogTitle className="text-lg font-black text-foreground">
              Brand Profile
            </DialogTitle>
          </div>
        </DialogHeader>

        {isLoading ? (
          <div className="text-center py-16 flex-1 flex flex-col items-center justify-center">
            <Activity className="w-8 h-8 animate-spin text-emerald-500 mx-auto mb-2" />
            <p className="text-sm text-slate-500">Loading brand profile...</p>
          </div>
        ) : brandDetails ? (
          <div className="flex-1 overflow-y-auto p-6 md:p-8 no-scrollbar bg-card/50">
            <div className="flex items-center gap-6 mb-8 pb-8 border-b border-border">
              {brandDetails.logo ? (
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-background border border-border shrink-0 shadow-sm relative">
                  <img src={brandDetails.logo} alt="Brand Logo" className="w-full h-full object-contain p-2" />
                </div>
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-border shrink-0 flex items-center justify-center">
                  <span className="text-3xl font-black text-zinc-300 dark:text-zinc-600 uppercase">
                    {brandDetails.name?.substring(0, 2)}
                  </span>
                </div>
              )}
              
              <div>
                <h2 className="text-2xl font-black text-foreground mb-1">{brandDetails.name}</h2>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                  <Hash className="w-3.5 h-3.5" />
                  <span>Slug: {brandDetails.slug}</span>
                </div>
                <div className="mt-2">
                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                    brandDetails.is_global ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  }`}>
                    {brandDetails.is_global ? 'Global Brand' : 'Shop Brand'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-background border border-border">
                <div className="flex items-center gap-2 mb-1 text-slate-400">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Created At</span>
                </div>
                <p className="font-semibold text-sm text-foreground">
                  {new Date(brandDetails.created_at).toLocaleDateString()}
                </p>
              </div>
              
              <div className="p-4 rounded-2xl bg-background border border-border">
                <div className="flex items-center gap-2 mb-1 text-slate-400">
                  <Activity className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Status</span>
                </div>
                <p className="font-semibold text-sm text-foreground">
                  {brandDetails.is_deleted ? 'Deleted' : 'Active'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500">Brand not found</div>
        )}
        
        <div className="p-6 border-t border-border shrink-0 bg-background/50 backdrop-blur-md">
          <Button onClick={onClose} className="w-full py-5 rounded-2xl text-sm shadow-sm">
            Close Profile
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
