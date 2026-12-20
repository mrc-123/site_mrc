"use client";

import FallbackImage from "@/componets/ui/FallbackImage";
import { ChevronLeft, ChevronRight, Download, FileText, Images, Maximize2, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ProjectAsset } from "@/lib/types/project";

type MediaAsset = Pick<ProjectAsset, "id" | "title" | "assetType" | "publicUrl" | "mimeType" | "fileSizeBytes">;

function fileLabel(asset: MediaAsset) {
  switch (asset.assetType) {
    case "brochure": return "بروشور المشروع";
    case "site_plan": return "مخطط الموقع";
    default: return "مخطط الطابق";
  }
}

function fileSize(bytes?: number) {
  if (!bytes || bytes < 0) return "";
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} ك.ب`;
  return `${(bytes / 1024 ** 2).toFixed(1)} م.ب`;
}

const previewButton = "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function ProjectMedia({ gallery, files, projectTitle }: {
  gallery: MediaAsset[];
  files: MediaAsset[];
  projectTitle: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [selection, setSelection] = useState<{ group: "gallery" | "files"; index: number } | null>(null);
  const [downloadError, setDownloadError] = useState(false);

  const active = selection && (selection.group === "gallery" ? gallery : files)[selection.index];
  const inGallery = selection?.group === "gallery";
  const canBrowse = inGallery && gallery.length > 1;
  const activeTitle = active && (active.title || (inGallery ? `صورة ${selection.index + 1} من ${projectTitle}` : fileLabel(active)));
  const urlPath = active?.publicUrl.split(/[?#]/, 1)[0] ?? "";
  const isImage = inGallery || active?.mimeType?.startsWith("image/") || /\.(avif|gif|jpe?g|png|svg|webp|bmp|heic|heif)$/i.test(urlPath);
  const isPdf = active?.mimeType === "application/pdf" || /\.pdf$/i.test(urlPath);
  const hasSelection = selection !== null;

  useEffect(() => {
    const modal = dialog.current;
    if (hasSelection && modal && !modal.open) modal.showModal();
  }, [hasSelection]);

  function open(group: "gallery" | "files", index: number, button: HTMLButtonElement) {
    trigger.current = button;
    setDownloadError(false);
    setSelection({ group, index });
  }

  async function download(asset: MediaAsset) {
    setDownloadError(false);
    try {
      const source = new URL(asset.publicUrl, window.location.href);
      const link = document.createElement("a");
      const filename = decodeURIComponent(source.pathname.split("/").pop() || "project-file");
      if (source.pathname.startsWith("/storage/v1/object/public/")) {
        source.searchParams.set("download", filename);
        link.href = source.href;
        link.download = filename;
        link.click();
        return;
      }
      const response = await fetch(source);
      if (!response.ok) throw new Error("Download failed");
      const objectUrl = URL.createObjectURL(await response.blob());
      link.href = objectUrl;
      link.download = filename;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch {
      setDownloadError(true);
    }
  }

  function browse(step: number) {
    setSelection((current) => current?.group === "gallery"
      ? { ...current, index: (current.index + step + gallery.length) % gallery.length }
      : current);
  }

  const photoButton = "group relative isolate overflow-hidden rounded-2xl bg-[#dedbd1] text-start text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#465965]";

  return (
    <section id="project-media" aria-labelledby="media-title" className="container-main mt-6 scroll-mt-28 rounded-2xl border border-white/40 bg-[#efede6]/95 p-4 shadow-xl md:mt-10 md:p-8" dir="rtl">
      <div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
          <h2 id="media-title" className="text-3xl font-medium md:text-5xl">صور وملفات المشروع</h2>
          {gallery.length > 1 && (
            <button type="button" onClick={(event) => open("gallery", 0, event.currentTarget)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#d3cfc3] bg-white/60 px-4 text-sm font-semibold transition-colors hover:bg-white">
              <Images size={17} aria-hidden="true" /> عرض كل الصور ({gallery.length})
            </button>
          )}
        </div>

        {gallery.length > 0 && (
          <div className={`grid grid-cols-2 gap-2.5 md:gap-4 ${gallery.length > 1 ? "md:h-[clamp(310px,37vw,490px)] md:grid-cols-3 md:auto-rows-fr" : ""}`}>
            {gallery.slice(0, 3).map((asset, index) => {
              const label = asset.title || `صورة ${index + 1} من ${projectTitle}`;
              const remaining = gallery.length - 3;
              return (
                <button key={asset.id || asset.publicUrl} type="button" aria-label={index === 2 && remaining > 0 ? `عرض الصور الإضافية (${remaining})` : `عرض ${label}`} onClick={(event) => open("gallery", index, event.currentTarget)}
                  className={`${photoButton} ${index === 0 ? "col-span-2 aspect-[16/10] md:aspect-auto" : "aspect-[4/3] md:aspect-auto"} ${gallery.length === 1 ? "md:h-[clamp(310px,37vw,490px)]" : ""} ${gallery.length > 2 && index === 0 ? "md:row-span-2" : ""} ${gallery.length === 2 && index === 1 ? "col-span-2 md:col-span-1" : ""}`}>
                  <FallbackImage src={asset.publicUrl} alt="" fill unoptimized sizes={index === 0 ? "(max-width: 767px) 100vw, 66vw" : "(max-width: 767px) 50vw, 33vw"} className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
                  <span className="absolute end-3 top-3 grid size-9 place-items-center rounded-full bg-black/55" aria-hidden="true"><Maximize2 size={16} /></span>
                  {(asset.title || (index === 2 && remaining > 0)) && (
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-3 pt-10 text-sm font-medium">
                      {index === 2 && remaining > 0 ? `${remaining} صور إضافية` : asset.title}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {files.length > 0 && (
          <div className={`grid gap-3 sm:grid-cols-2 ${gallery.length ? "mt-6 md:mt-8" : ""}`}>
            {files.map((asset, index) => {
              const label = fileLabel(asset);
              const size = fileSize(asset.fileSizeBytes);
              return (
                <button key={asset.id || asset.publicUrl} type="button" onClick={(event) => open("files", index, event.currentTarget)} className="group flex min-h-20 items-center gap-3 rounded-2xl border border-[#ded9ce] bg-[#faf9f5] p-3 text-start transition-colors hover:border-[#a7a89e] hover:bg-white md:px-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#eaece6] text-[#354c43]"><FileText size={20} aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-sm font-bold md:text-base">{asset.title || label}</span>
                    {(asset.title || size) && <span className="mt-1 block text-xs text-[#526370]">{[asset.title && label, size].filter(Boolean).join(" · ")}</span>}
                  </span>
                  <Maximize2 size={16} aria-hidden="true" className="shrink-0 text-[#526370]" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <dialog ref={dialog} aria-label="معاينة وسائط المشروع" className="m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-6xl overflow-auto rounded-2xl border border-white/15 bg-[#132431] p-0 text-white shadow-2xl backdrop:bg-[#09131b]/85" onClose={() => {
        setSelection(null);
        trigger.current?.focus();
      }} onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }} onKeyDown={(event) => {
        if (canBrowse && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
          event.preventDefault();
          browse(event.key === "ArrowLeft" ? 1 : -1);
        }
      }}>
        {active && (
          <div className="p-3 md:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="min-w-0" aria-live="polite">
                <h3 id={titleId} className="break-words text-sm font-semibold md:text-base">{activeTitle}</h3>
                {canBrowse && <p dir="ltr" className="mt-1 text-end text-xs text-white/75">{selection.index + 1} / {gallery.length}</p>}
              </div>
              <div className="flex shrink-0 gap-2">
                {!inGallery && <button type="button" onClick={() => void download(active)} aria-label="تحميل الملف" className={previewButton}><Download size={18} /></button>}
                <button type="button" aria-label="إغلاق المعاينة" className={previewButton} onClick={() => dialog.current?.close()}><X size={20} /></button>
              </div>
            </div>
            {downloadError && <p role="status" className="mb-3 text-sm text-rose-200">تعذّر تحميل الملف. حاول مرة أخرى.</p>}
            <div className="relative overflow-hidden rounded-xl bg-[#0b1720]">
              {isImage ? (
                <div className="relative h-[min(65dvh,680px)]"><FallbackImage src={active.publicUrl} alt={activeTitle || ""} fill unoptimized sizes="(max-width: 1152px) 100vw, 1152px" className="object-contain" /></div>
              ) : isPdf ? (
                <iframe src={active.publicUrl} title={activeTitle || "معاينة الملف"} className="h-[68dvh] w-full bg-white" />
              ) : (
                <p className="px-4 py-12 text-center text-sm">المعاينة غير متاحة لهذا الملف. يمكنك تحميله من الزر أعلاه.</p>
              )}
            </div>
            {canBrowse && (
              <div className="mt-3 flex justify-center gap-3">
                <button type="button" className={previewButton} onClick={() => browse(-1)}><ChevronRight size={18} aria-hidden="true" /> السابقة</button>
                <button type="button" className={previewButton} onClick={() => browse(1)}>التالية <ChevronLeft size={18} aria-hidden="true" /></button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
