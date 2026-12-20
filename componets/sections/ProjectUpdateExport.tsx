"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Share2, X } from "lucide-react";
import { drawProjectUpdate, type ExportSlot, type UpdateImageOptions } from "@/lib/projectUpdateImage";
import type { StreetDirection } from "@/lib/types/street-direction";
import styles from "./ProjectUpdateExport.module.css";

type Props = {
  title: string;
  street: StreetDirection;
  floors: ExportSlot[][];
  roof: boolean;
  listedForSale: boolean;
  omitted: { all: number; available: number };
};

const optionsList = [
  { key: "availableOnly", label: "المتاحة فقط" },
  { key: "showPrices", label: "إظهار الأسعار" },
  { key: "showFloors", label: "إظهار الأدوار" },
] as const;

function ExportPreview({ title, street, floors, roof, listedForSale, omitted, capturedAt }: Props & { capturedAt: Date }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [options, setOptions] = useState<UpdateImageOptions>({
    availableOnly: true, showPrices: listedForSale, showFloors: true,
  });
  const [image, setImage] = useState<{ file: File; options: UpdateImageOptions } | null>(null);
  const [error, setError] = useState("");
  const excluded = options.availableOnly ? omitted.available : omitted.all;

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      try {
        drawProjectUpdate(element, { title, street, floors, roof, capturedAt, options, omitted: excluded });
        element.toBlob((blob) => {
          if (cancelled) return;
          if (!blob) {
            setError("تعذّر تجهيز ملف الصورة.");
            return;
          }
          const name = title.replace(/[<>:"/\\|?*]/g, "").trim() || "مساكن";
          setImage({ file: new File([blob], `${name} - تحديث الوحدات.png`, { type: "image/png" }), options });
        }, "image/png");
      } catch {
        setError("تعذّر رسم صورة التحديث.");
      }
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [title, street, floors, roof, capturedAt, options, excluded]);

  const file = image?.options === options ? image.file : null;
  const shareSupported = file && typeof navigator.share === "function" && navigator.canShare?.({ files: [file] });

  function download() {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function share() {
    if (!file || !shareSupported) return;
    try {
      await navigator.share({ files: [file] });
    } catch (reason) {
      if (!(reason instanceof DOMException && reason.name === "AbortError")) {
        setError("تعذّرت مشاركة الصورة. تقدر تحمّلها مباشرة.");
      }
    }
  }

  return (
    <>
      <div className={styles.options} aria-label="خيارات الصورة">
        {optionsList.filter(({ key }) => key !== "showPrices" || listedForSale).map(({ key, label }) => (
          <label key={key}>
            <input type="checkbox" checked={options[key]} onChange={(event) => {
              const checked = event.currentTarget.checked;
              setError("");
              setOptions((current) => ({ ...current, [key]: checked }));
            }} />
            {label}
          </label>
        ))}
      </div>
      <div className={styles.preview}>
        <canvas ref={canvas} width={1080} height={1920} role="img"
          aria-label="معاينة صورة التحديث بالواجهتين الأمامية والخلفية" />
      </div>
      <div className={styles.footer}>
        {excluded > 0 && <p>وحدات غير مرتبطة بالمجسم: {excluded}.</p>}
        {error && <p role="alert">{error}</p>}
        <div className={styles.actions}>
          <button type="button" disabled={!file} onClick={download}><Download size={16} /> تحميل PNG</button>
          {shareSupported && <button type="button" onClick={share}><Share2 size={16} /> مشاركة الصورة</button>}
        </div>
      </div>
    </>
  );
}

export default function ProjectUpdateExport(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [snapshot, setSnapshot] = useState<(Props & { capturedAt: Date }) | null>(null);

  return (
    <>
      <button className={styles.launch} type="button" aria-haspopup="dialog" onClick={() => {
        setSnapshot({ ...props, capturedAt: new Date() });
        dialog.current?.showModal();
      }}>
        <Share2 size={15} aria-hidden="true" /> إرسال تحديثات
      </button>
      <dialog className={styles.dialog} ref={dialog} aria-label="تصدير صورة تحديثات المشروع"
        onClose={() => { if (!dialog.current?.open) setSnapshot(null); }}>
        <header className={styles.header}>
          <h3>إرسال تحديثات</h3>
          <button type="button" aria-label="إغلاق معاينة التحديث" onClick={() => dialog.current?.close()}><X size={18} /></button>
        </header>
        {snapshot && <ExportPreview {...snapshot} />}
      </dialog>
    </>
  );
}
