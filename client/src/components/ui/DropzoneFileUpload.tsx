"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useDropzone, DropzoneOptions, FileRejection, FileError } from "react-dropzone";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UploadCloud, Image as ImageIcon, FileText, File, Eye, Pencil, X, AlertCircle } from "lucide-react";

const MAX_SIZE_MB = 6;

// Universal preview renderer
export const renderPreview = (previewUrl: string | Blob | null) => {
  if (!previewUrl) return null;

  let fileType = "image";
  let fileUrl = typeof previewUrl === "string" ? previewUrl : "";

  // Remove query params if string for extension checking
  let cleanUrl = typeof previewUrl === "string" ? previewUrl.split("?")[0] : previewUrl;

  // Blob file
  if (previewUrl instanceof Blob) {
    fileUrl = URL.createObjectURL(previewUrl);
    fileType = previewUrl.type === "application/pdf" ? "application/pdf" : "image";
  }
  // Base64 string
  else if (typeof previewUrl === "string" && previewUrl.startsWith("data:")) {
    const match = previewUrl.match(/^data:(.*?);base64,/);
    const mimeType = match ? match[1] : "";
    fileType = mimeType.startsWith("image/") ? "image" : mimeType;
  }
  // File extension
  else if (typeof cleanUrl === "string") {
    if (cleanUrl.match(/\.(pdf)$/i)) fileType = "application/pdf";
    else if (cleanUrl.match(/\.(jpeg|jpg|png|gif|webp)$/i)) fileType = "image";
  }

  if (fileType === "image") {
    return (
      <img
        src={fileUrl}
        alt="Preview"
        className="w-full h-auto object-contain max-h-[75vh] rounded-2xl"
      />
    );
  }
  if (fileType === "application/pdf") {
    return (
      <object
        data={fileUrl}
        type="application/pdf"
        className="w-full h-[75vh] rounded-2xl border-none"
      />
    );
  }
  return <div className="text-center p-8 text-slate-400 font-medium">No preview available</div>;
};

interface DropzoneFileUploadProps {
  onChange: (file: File | null) => void;
  errors?: Record<string, unknown>;
  setErrors?: (updater: unknown) => void;
  name: string;
  label: string;
  value?: File | string | null;
  allowTypes?: DropzoneOptions["accept"];
  disabled?: boolean;
  required?: boolean;
  is_view_btn?: boolean;
}

export default function DropzoneFileUpload({
  onChange,
  errors,
  setErrors,
  name,
  label,
  value,
  allowTypes,
  disabled = false,
  required = true,
  is_view_btn = true,
}: DropzoneFileUploadProps) {
  const [file, setFile] = useState<File | string | null>(value || null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewSrc, setPreviewSrc] = useState<string | Blob | null>(null);

  const isUrl = typeof file === "string";

  const getFileIcon = () => {
    if (!file) return <File className="w-5 h-5 text-slate-500" />;
    
    let type = "";
    if (isUrl) {
      type = (file as string).split(".").pop()?.toLowerCase() || "";
    } else {
      type = (file as File).type;
    }

    if (type.includes("pdf") || type === "pdf") return <FileText className="w-5 h-5 text-indigo-400" />;
    if (type.includes("image") || ["jpg", "jpeg", "png", "gif", "webp"].includes(type)) return <ImageIcon className="w-5 h-5 text-indigo-400" />;
    return <File className="w-5 h-5 text-slate-500" />;
  };

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      if (disabled) return;

      if (fileRejections.length && setErrors) {
        const rejection = fileRejections[0];
        const messages = rejection.errors.map((e: FileError) => {
          switch (e.code) {
            case "file-too-large":
              return `File must be smaller than ${MAX_SIZE_MB} MB.`;
            case "file-invalid-type":
              return "Invalid file type.";
            default:
              return e.message;
          }
        });
        
        // Support both function updaters (useState) and direct objects
        if (typeof setErrors === 'function') {
          try {
            setErrors((prev: Record<string, unknown>) => ({ ...prev, [name]: messages.join(" ") }));
          } catch {
            setErrors({ [name]: messages.join(" ") });
          }
        }
        return;
      }

      const selectedFile = acceptedFiles[0];
      if (!selectedFile) return;

      if (setErrors && typeof setErrors === 'function') {
        try {
          setErrors((prev: Record<string, unknown>) => ({ ...prev, [name]: null }));
        } catch {}
      }
      
      setFile(selectedFile);
      onChange(selectedFile);
    },
    [onChange, name, setErrors, disabled]
  );

  const handleView = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!file) return;
    const src = isUrl ? (file as string) : (file as Blob);
    setPreviewSrc(src);
    setPreviewOpen(true);
  };

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: allowTypes || {
      "application/pdf": [],
      "image/jpeg": [],
      "image/png": [],
      "image/webp": [],
    },
    maxSize: MAX_SIZE_MB * 1024 * 1024,
    maxFiles: 1,
    noClick: true,
    noKeyboard: true,
    disabled,
  });

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    setFile(null);
    onChange(null);

    if (setErrors && typeof setErrors === 'function') {
      try {
        if (required) {
          setErrors((prev: Record<string, unknown>) => ({ ...prev, [name]: "File is required." }));
        } else {
          setErrors((prev: Record<string, unknown>) => ({ ...prev, [name]: null }));
        }
      } catch {}
    }
  };

  const [prevValue, setPrevValue] = useState<File | string | null>(value || null);

  if (value !== prevValue) {
    setPrevValue(value || null);
    setFile(value || null);
  }

  // Extract error message safely if it comes from react-hook-form
  const errorMessage = errors?.[name]
    ? typeof errors[name] === 'string'
      ? (errors[name] as string)
      : typeof (errors[name] as Record<string, unknown>)?.message === 'string'
      ? ((errors[name] as Record<string, unknown>).message as string)
      : null
    : null;

  return (
    <div className="w-full space-y-1.5">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 pl-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <div
        {...getRootProps()}
        className={cn(
          "bg-background border border-border rounded-2xl transition-all overflow-hidden flex items-center min-h-[3rem] focus-within:ring-2 focus-within:ring-primary/50",
          disabled
            ? "bg-muted/50 cursor-not-allowed opacity-60"
            : "hover:border-primary/50 cursor-pointer shadow-sm group"
        )}
        onClick={!file && !disabled ? open : undefined}
      >
        <input {...getInputProps()} disabled={disabled} />

        {!file ? (
          <Button
            type="button"
            variant="ghost"
            onClick={!disabled ? open : undefined}
            disabled={disabled}
            className="w-full h-full flex items-center justify-center gap-2 text-slate-400 hover:text-primary hover:bg-primary/5"
          >
            <UploadCloud className="w-5 h-5" />
            <span>Upload File</span>
          </Button>
        ) : (
          <div className="flex items-center justify-between w-full p-2 pl-3">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800">
                {getFileIcon()}
              </div>
              <span className="truncate text-sm font-semibold text-foreground max-w-[150px] sm:max-w-[250px]">
                {isUrl ? (file as string).split("/").pop()?.split("?")[0] : (file as File).name}
              </span>
            </div>

            <div className="flex items-center gap-1 pr-1 shrink-0">
              {is_view_btn && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="View"
                  onClick={handleView}
                  disabled={disabled}
                  className="text-slate-400 hover:text-primary hover:bg-primary/10 rounded-xl"
                >
                  <Eye className="w-4 h-4" />
                </Button>
              )}

              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Change"
                onClick={(e) => { e.stopPropagation(); if (!disabled) open(); }}
                disabled={disabled}
                className="text-slate-400 hover:text-primary hover:bg-primary/10 rounded-xl"
              >
                <Pencil className="w-4 h-4" />
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Remove"
                onClick={removeFile}
                disabled={disabled}
                className="text-slate-400 hover:text-destructive hover:bg-destructive/10 rounded-xl"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {errorMessage && (
        <p className="flex items-center gap-1.5 text-red-400 text-xs mt-2 font-semibold pl-1 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="w-3.5 h-3.5" />
          {errorMessage}
        </p>
      )}

      {/* Modern Dialog for Preview */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-4xl w-[95vw] bg-card/95 backdrop-blur-xl border border-border/50 rounded-3xl shadow-2xl focus-visible:outline-none flex flex-col p-0 overflow-hidden h-[95vh] sm:h-[90vh]">
          <DialogHeader className="border-b border-border/50 p-6 shrink-0 flex flex-row items-center justify-between bg-background/50 backdrop-blur-md">
            <DialogTitle className="text-xl font-black text-foreground">
              {label || "File Preview"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto m-6 rounded-2xl flex items-center justify-center bg-slate-950/20 dark:bg-black/40 border border-border/30">
            {renderPreview(previewSrc)}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
