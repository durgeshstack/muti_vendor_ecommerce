import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { AlertTriangle, Trash2, Activity } from "lucide-react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, isPending }: DeleteConfirmModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md bg-card border border-border rounded-3xl p-6 shadow-2xl space-y-6 focus-visible:outline-none">
        <div className="flex items-center gap-3 text-destructive">
          <div className="p-2 bg-red-50 dark:bg-red-950/20 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-black">Confirm Deletion</h3>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed font-semibold">
          Warning: Deleting this shop will **permanently remove** all database records, cascade-delete all linked user accounts, and purge all branding images.
        </p>

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 border border-border hover:bg-slate-100 dark:hover:bg-slate-800 font-bold rounded-2xl transition-all text-xs text-foreground">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={isPending} className="flex-1 py-3 bg-destructive hover:bg-opacity-90 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 text-xs">
            {isPending ? <Activity className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            <span>Confirm Delete</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}