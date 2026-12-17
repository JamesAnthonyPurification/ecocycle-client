"use client";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { LuImagePlus, LuX } from "react-icons/lu";
import { uploadImage } from "@/lib/api";

export default function ImageUpload({
  value,
  onChange,
  folder,
  label = "Upload image",
  required = false,
  compact = false,
}: {
  value?: string;
  onChange: (url: string) => void;
  folder: "categories" | "profiles" | "waste" | "proofs";
  label?: string;
  required?: boolean;
  compact?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function handle(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, folder);
      onChange(url);
      toast.success("Image uploaded");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-3">
      <div className={`relative overflow-hidden rounded-xl border border-dashed border-base-300 bg-base-200 ${compact ? "h-16 w-16" : "h-24 w-24"} shrink-0`}>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Uploaded" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-base-content/40">
            <LuImagePlus size={24} />
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 grid place-items-center bg-base-100/70">
            <span className="loading loading-spinner text-primary" />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex gap-2">
          <button type="button" className="btn btn-outline btn-sm" disabled={uploading} onClick={() => input.current?.click()}>
            {uploading ? "Uploading…" : value ? "Change" : label}
          </button>
          {value && !required && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange("")} aria-label="Remove image">
              <LuX />
            </button>
          )}
        </div>
        <span className="text-xs text-base-content/50">JPG, PNG, WEBP or GIF · max 2MB{required ? " · required" : " · optional"}</span>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
    </div>
  );
}
