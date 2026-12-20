"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { UploadCloud, X, ImagePlus, Loader2, AlertTriangle } from "lucide-react";
import { AdminFieldLabel, AdminHint, AdminError } from "@/componets/ui/AdminFields";

type UploadImageProps = {
  label: string;
  valueUrl?: string;
  projectId?: string;
  prevCoverPath?: string;
  required?: boolean;
  hint?: string;
  onUploaded: (payload: { imageUrl: string; coverPath: string }) => void;
  onRemoved?: () => void;
};

export default function UploadImage({
  label,
  valueUrl,
  projectId,
  prevCoverPath,
  required,
  hint,
  onUploaded,
  onRemoved,
}: UploadImageProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(valueUrl);

  const handleChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("الملف المختار ليس صورة.");
      return;
    }

    setError(null);
    setBusy(true);

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    const formData = new FormData();
    formData.append("file", file);
    if (projectId) formData.append("projectId", projectId);
    if (prevCoverPath) formData.append("prevCoverPath", prevCoverPath);

    try {
      const res = await fetch("/api/projects/upload-cover", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as
        | { ok: true; imageUrl: string; coverPath: string }
        | { ok: false; error: string };

      if (!res.ok || !data.ok) {
        throw new Error(
          "error" in data ? data.error : `خطأ فـي الرفع: ${res.status}`
        );
      }

      onUploaded({ imageUrl: data.imageUrl, coverPath: data.coverPath });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "تعذر رفع الصورة";
      setError(msg);
      setPreviewUrl(valueUrl);
    } finally {
      URL.revokeObjectURL(objectUrl);
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = () => {
    setPreviewUrl(undefined);
    setError(null);
    onRemoved?.();
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      <AdminFieldLabel required={required}>{label}</AdminFieldLabel>

      {previewUrl ? (
        <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-white">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--surface-soft)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="معاينة صورة الغلاف"
              className="h-full w-full object-cover"
            />
            {busy ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-white">
                <div className="flex flex-col items-center gap-2 text-[12px]">
                  <Loader2 size={22} className="animate-spin" />
                  جاري الرفع إلى Supabase...
                </div>
              </div>
            ) : null}
          </div>
          <div className="flex items-center justify-between gap-2 p-3 text-[12px]">
            <span className="text-[var(--muted)] truncate">
              {previewUrl.startsWith("blob:") ? "معاينة محلية — جاري الرفع..." : "تم الرفع بنجاح (Public URL)"}
            </span>
            <button
              type="button"
              onClick={handleRemove}
              disabled={busy}
              className="
                inline-flex items-center gap-1.5 rounded-xl
                border border-[var(--border)] bg-white px-3 py-1.5
                text-[var(--danger)] transition-colors
                hover:bg-[var(--danger)]/10
                disabled:cursor-not-allowed disabled:opacity-60
              "
            >
              <X size={14} />
              إزالة الصورة
            </button>
          </div>
        </div>
      ) : (
        <label
          className={`
            group relative flex min-h-[180px] cursor-pointer flex-col
            items-center justify-center gap-3 rounded-[var(--radius-lg)]
            border border-dashed bg-white p-6 text-center transition-all
            ${
              busy
                ? "border-[var(--primary)]/40 bg-[var(--primary-soft)]/40"
                : "border-[var(--border)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary-soft)]/25"
            }
          `}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleChange}
            disabled={busy}
          />
          {busy ? (
            <div className="flex flex-col items-center gap-2 text-[var(--primary)]">
              <Loader2 size={28} className="animate-spin" />
              <span className="text-[13px] font-medium">
                جاري رفع الصورة...
              </span>
            </div>
          ) : (
            <>
              <div
                className="
                  flex h-14 w-14 items-center justify-center rounded-2xl
                  bg-[var(--primary-soft)] text-[var(--primary)]
                  shadow-[var(--shadow-sm)]
                  transition-transform duration-300
                  group-hover:scale-105
                "
              >
                <ImagePlus size={26} />
              </div>
              <div>
                <div className="text-[14px] font-medium text-[var(--text-main)]">
                  اضغط لاختيار صورة الغلاف
                </div>
                <div className="mt-1 flex items-center justify-center gap-1.5 text-[12px] text-[var(--muted)]">
                  <UploadCloud size={13} />
                  اسحب وافلت هنا أو اضغط للاختيار (JPG, PNG, WEBP — حتى 5MB)
                </div>
              </div>
            </>
          )}
        </label>
      )}

      {hint && !error ? <AdminHint>{hint}</AdminHint> : null}
      {error ? (
        <div className="mt-2 flex items-start gap-2 text-[12px] text-[var(--danger)]">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          <AdminError>{error}</AdminError>
        </div>
      ) : null}
    </div>
  );
}
