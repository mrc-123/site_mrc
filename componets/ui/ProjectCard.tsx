"use client";

import FallbackImage from "./FallbackImage";
import Link from "next/link";
import { MapPin, BadgeInfo, ArrowLeft } from "lucide-react";
import type { ElementType } from "react";
import type { ProjectRecord, ProjectStatus } from "@/lib/types/project";
import {
  getProjectCombinedStatusText,
  getCommercialStatus,
  isProjectListedForSale,
  PROJECT_COMMERCIAL_BADGE_STYLES,
} from "@/lib/types/project";

type ProjectCardProps = {
  title: string;
  location: string;
  image: string;
  status?: string;
  /** مشروع كامل (اختياري) — إذا وُجِد استُخدم مباشرة لحساب الحالة بدقة أكبر */
  project?: ProjectRecord;
  /**
   * الرابط اليدوي الاختياري. إذا لم يوجد + كان هناك project.id
   * نستخدم الرابط الديناميكي /projects/{id} تلقائياً.
   */
  href?: string;
};

export default function ProjectCard({
  title,
  location,
  image,
  status = "قريباً",
  project,
  href: manualHref,
}: ProjectCardProps) {
  const p = project ?? ({ status: status as ProjectStatus } as ProjectRecord);

  const combinedStatusText = getProjectCombinedStatusText(p);
  const commercial = getCommercialStatus(p);
  const listed = isProjectListedForSale(p);

  // حساب الرابط النهائي
  const finalHref =
    manualHref ||
    (project && project.id && String(project.id).trim().length > 0
      ? `/projects/${encodeURIComponent(String(project.id).trim())}`
      : null);

  // لون الـ Badge الرئيسي يعتمد على الحالة التجارية (وفق دلالات واضحة للزائر)
  const badgeClass = PROJECT_COMMERCIAL_BADGE_STYLES[commercial];

  // نلف البطاقة بأكملها بـ Link إذا كان الرابط متاحاً
  const CardWrapper: ElementType = finalHref ? Link : "div";
  const wrapperProps = finalHref
    ? { href: finalHref }
    : {};

  return (
    <CardWrapper
      {...wrapperProps}
      className="
        group
        relative
        block
        overflow-hidden
        rounded-[var(--radius-lg)]
        border
        border-[var(--border)]
        bg-[var(--card)]
        shadow-[var(--shadow-sm)]
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-[var(--shadow-md)]
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--primary)]/30
      "
    >
      <div className="relative h-64 overflow-hidden">
        <FallbackImage
          src={image}
          alt={title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/20 to-transparent" />

        <span
          className={`
            absolute right-4 top-4
            inline-flex items-center gap-1.5
            rounded-full
            px-3.5 py-1.5
            text-[11.5px] font-semibold
            shadow-sm
            backdrop-blur-sm
            ${badgeClass}
          `}
        >
          <BadgeInfo size={13} />
          {combinedStatusText}
        </span>
      </div>

      <div className="p-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="card-title">{title}</h3>
          </div>

          <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
            <MapPin size={16} />
            {location}
          </div>

          {/* سطر شرح مختصر للحالات حسب قواعد الامتثال */}
          {!listed && (
            <div className="mt-3 flex items-start gap-2 rounded-[var(--radius-sm)] bg-slate-50 p-2.5 text-[11.5px] leading-5 text-slate-600 ring-1 ring-slate-100">
              <BadgeInfo
                size={14}
                className="mt-0.5 flex-shrink-0 text-slate-500"
              />
              <span>
                {commercial === "coming_soon"
                  ? "يُعرض هذا المشروع ضمن محفظتنا للاعمال — سيتم الإعلان عن طرحه للبيع قريباً."
                  : commercial === "sold_out"
                  ? "هذا المشروع مباع بالكامل حالياً — تفضل بتصفح مشاريعنا الأخرى المتاحة."
                  : "يُعرض هذا المشروع ضمن محفظة أعمالنا — وهو غير مطروح للبيع فـي الوقت الحالي."}
              </span>
            </div>
          )}

          {/* الأزرار — نستخدم spans منسقة كأزرار لمنع تداخل وسوم <a> داخل <a> وتفادي hydration error */}
          <div className="mt-6 flex gap-3">
            <span
              className="
                flex-1
                inline-flex
                items-center
                justify-center
                gap-1.5
                rounded-[var(--radius-md)]
                bg-[var(--primary)]
                px-4
                py-3
                text-[13.5px]
                font-medium
                text-white
                shadow-[var(--shadow-sm)]
                transition-all
                duration-300
                group-hover:bg-[#074fd0]
                group-hover:shadow-[var(--shadow-md)]
              "
            >
              {listed ? "عرض التفاصيل" : "تعرف على المشروع"}
              <ArrowLeft size={15} className="-mr-0.5 transition-transform duration-200 group-hover:-translate-x-1" />
            </span>

            <span
              className="
                flex-1
                inline-flex
                items-center
                justify-center
                rounded-[var(--radius-md)]
                border
                border-[var(--border)]
                bg-white
                px-4
                py-3
                text-[13.5px]
                font-medium
                text-[var(--text-main)]
                transition-all
                duration-200
                group-hover:border-slate-300
                group-hover:bg-slate-50
              "
            >
              تواصل معنا
            </span>
          </div>
        </div>
      </div>
    </CardWrapper>
  );
}
