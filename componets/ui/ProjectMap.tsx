"use client";

import { MapPin, ExternalLink, AlertTriangle } from "lucide-react";
import type { ProjectRecord } from "@/lib/types/project";

type ProjectMapProps = {
  project: ProjectRecord;
  title?: string;
};

export default function ProjectMap({ project, title }: ProjectMapProps) {
  const locationUrl = (project.locationUrl || "").trim();
  const lat = project.latitude;
  const long = project.longitude;

  // تحديد الاستراتيجية الأفضل للعرض
  const hasValidLatLong =
    typeof lat === "number" &&
    typeof long === "number" &&
    !Number.isNaN(lat) &&
    !Number.isNaN(long) &&
    (lat !== 0 || long !== 0);

  // محاولة استخراج embed URL من روابط Google Maps الشائعة
  let embedUrl: string | null = null;
  let directLink: string | null = locationUrl.length > 0 ? locationUrl : null;

  if (hasValidLatLong) {
    // أولوية 1: عرض عبر الإحداثيات (أكثر دقة)
    const q = encodeURIComponent(`${lat},${long}`);
    embedUrl = `https://www.google.com/maps?q=${q}&output=embed`;
    if (!directLink) {
      directLink = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
    }
  } else if (locationUrl.length > 0) {
    // أولوية 2: جرب تحويل روابط Google Maps العادية إلى embed
    try {
      const u = new URL(locationUrl);
      if (
        u.hostname.includes("google.com") ||
        u.hostname.includes("maps.app.goo.gl")
      ) {
        // إذا كان رابط google maps عادي → نحوله إلى embed العام
        const placeOrQuery =
          u.searchParams.get("q") ||
          u.pathname.split("/").find(Boolean) ||
          "";
        if (placeOrQuery.length > 0) {
          const q = encodeURIComponent(placeOrQuery);
          embedUrl = `https://www.google.com/maps/search/?api=1&query=${q}&output=embed`;
        } else {
          embedUrl = `https://www.google.com/maps?output=embed`;
        }
      } else {
        // روابط خارجية غير جوجل (مثل خرائط أخرى) — نعرضها مباشرة فـي iframe إن أمكن
        embedUrl = locationUrl;
      }
    } catch {
      // فشل تحليل الرابط → نعرضه كرابط مباشر فقط
      embedUrl = null;
    }
  }

  const hasEmbed = embedUrl && embedUrl.length > 0;

  return (
    <section
      className="
        relative
        rounded-[var(--radius-xl)]
        border border-[var(--border)]
        bg-[var(--surface)]
        overflow-hidden
        shadow-[var(--shadow-sm)]
      "
    >
      {/* Header Bar */}
      <div
        className="
          flex
          flex-wrap
          items-center
          justify-between
          gap-3
          border-b border-[var(--border)]
          bg-gradient-to-l
          from-[var(--primary-soft)]/50
          to-transparent
          p-4
          md:p-5
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-2xl
              bg-[var(--primary)]/95
              text-white
              shadow-[0_8px_20px_rgba(10,102,255,0.22)]
            "
          >
            <MapPin size={18} />
          </div>
          <div>
            <p className="text-[11px] tracking-wide text-[var(--muted)] md:text-xs">
              موقع المشروع على الخريطة
            </p>
            <p className="card-title !text-[17px] !leading-6 text-[var(--text-main)]">
              {title || project.title || "موقع المشروع"}
            </p>
            {project.locationText && (
              <p className="mt-0.5 text-[12.5px] leading-6 text-[var(--muted)] md:text-sm">
                {project.locationText}
              </p>
            )}
          </div>
        </div>

        {directLink && (
          <a
            href={directLink}
            target="_blank"
            rel="noopener noreferrer"
            className="
              inline-flex
              items-center
              gap-1.5
              rounded-2xl
              bg-white
              px-4
              py-2.5
              text-[13px]
              font-medium
              text-[var(--primary)]
              ring-1
              ring-[var(--border)]
              transition-all
              duration-200
              hover:-translate-y-0.5
              hover:text-[#074fd0]
              hover:shadow-[0_8px_18px_rgba(10,102,255,0.14)]
            "
          >
            <ExternalLink size={14} />
            افتح الخريطة فـي تبويب جديد
          </a>
        )}
      </div>

      {/* Map Body */}
      <div className="relative w-full bg-slate-100">
        {hasEmbed ? (
          <iframe
            title={`خريطة ${project.title || "المشروع"}`}
            src={embedUrl!}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="
              w-full
              h-[380px]
              sm:h-[420px]
              md:h-[460px]
              border-0
              block
              bg-[var(--background)]
            "
          />
        ) : (
          <div
            className="
              flex
              h-[380px]
              w-full
              flex-col
              items-center
              justify-center
              gap-3
              bg-gradient-to-br
              from-slate-50
              via-slate-100/70
              to-[var(--primary-soft)]/30
              px-6
              text-center
              sm:h-[420px]
              md:h-[460px]
            "
          >
            <div
              className="
                flex
                h-16
                w-16
                items-center
                justify-center
                rounded-full
                bg-white
                text-amber-600
                shadow-[0_8px_20px_rgba(251,191,36,0.18)]
                ring-1
                ring-amber-100
              "
            >
              <AlertTriangle size={28} />
            </div>
            <div className="max-w-md">
              <div className="text-[16px] font-bold text-slate-800">
                لا توجد بيانات خريطة كافـية لهذا المشروع
              </div>
              <p className="mt-2 text-[13px] leading-7 text-slate-600">
                يُرجى إضافة رابط الموقع
                {hasValidLatLong ? "" : " أو إحداثيات خط العرض وطول الخط"}
                فـي بيانات المشروع من لوحة التحكم لعرض الخريطة هنا.
              </p>
              {directLink && (
                <a
                  href={directLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    mt-4
                    inline-flex
                    items-center
                    gap-1.5
                    rounded-2xl
                    bg-[var(--primary)]
                    px-5
                    py-2.5
                    text-[13px]
                    font-medium
                    text-white
                    shadow-[0_8px_20px_rgba(10,102,255,0.22)]
                    transition-all
                    duration-200
                    hover:bg-[#074fd0]
                  "
                >
                  <ExternalLink size={14} />
                  زر الموقع على الخريطة
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
