"use client";

import FallbackImage from "./FallbackImage";
import Link from "next/link";
import { Maximize2 } from "lucide-react";
import type {
  ProjectUnitRecord,
  ProjectUnitStatus,
  UnitTemplateRecord,
} from "@/lib/types/project";
import {
  UNIT_STATUS_LABELS,
  UNIT_STATUS_BADGE_COLORS,
  UNIT_TYPE_LABELS,
} from "@/lib/types/project";

// ============================================================
// تعريف Props البطاقة بطريقة تتوافق مع هيكل قاعدة البيانات:
//
// نموذج البيانات:
//   Project
//     └── UnitTemplate   (المواصفات المشتركة: صورة النموذج / مساحة / غرف ..)
//           └── ProjectUnits   (الوحدات الفعلية: الرقم / الحالة / سعر خاص ..)
//
// لذلك:
//   - الأصل: دائماً نمرّر "الوحدة الفعلية" projectUnit.
//   - الاختياري: template إن كانت الوحدة مربوطة بنموذج (templateId != NULL).
//     (لو كانت الوحدة غير مربوطة، نعرض بيانات الوحدة بدون المواصفات القادمة من النموذج).
// ============================================================

export type UnitCardStatus = ProjectUnitStatus;

export type UnitCardProps = {
  /** الوحدة الفعلية من جدول project_units (مطلوبة دائماً) */
  unit: ProjectUnitRecord;
  /** النموذج المرتبط بالوحدة إن وجد (اختياري — إذا كانت الوحدة غير مربوطة تمرّر null/undefined) */
  template?: UnitTemplateRecord | null;
  /** رابط صفحة تفاصيل الوحدة (اختياري — إن وجد نستخدمه بدلاً من onClick) */
  href?: string | null;
  /** دالة النقر على البطاقة (تعمل فقط للحالات المتاحة والمحجوزة) */
  onClick?: () => void;
  /**
   * السماح بنقل التركيز للعناصر الداخلية
   */
  tabIndex?: number;
};

// مصدر السعر حسب الأفضلية (حسب منطق الـ JOIN المكتوب فـي unitsSupabase.ts):
//   1) listingPrice الخاص بالوحدة نفسها (لو محدد) — لأنه السعر المتفاوض عليه للوحدة المحددة
//   2) finalPrice المشتق من الـ JOIN (إذا كان موجوداً مسبقاً) — وهو listingPrice ?? basePrice
//   3) basePrice الخاص بالنموذج (السعر الافتراضي الموحد للوحدات من نفس النموذج)
function resolveUnitPrice(
  unit: ProjectUnitRecord,
  template: UnitTemplateRecord | null | undefined
): number | null {
  const p =
    typeof unit.listingPrice === "number" && !Number.isNaN(unit.listingPrice)
      ? unit.listingPrice
      : typeof unit.finalPrice === "number" && !Number.isNaN(unit.finalPrice)
      ? unit.finalPrice
      : template &&
          typeof template.basePrice === "number" &&
          !Number.isNaN(template.basePrice)
      ? template.basePrice
      : null;
  // تجنب عرض صفر كسعر
  if (p === null || p === undefined) return null;
  return Number(p) > 0 ? Number(p) : null;
}

// مصدر المساحة حسب الأفضلية:
//   1) builtUpAreaSqm المشتق / الخاص بالوحدة إن وجد
//   2) builtUpAreaSqm الخاص بالنموذج
//   3) netAreaSqm الخاص بالنموذج كبديل أخير
function resolveUnitArea(
  unit: ProjectUnitRecord,
  template: UnitTemplateRecord | null | undefined
): number | null {
  const a =
    typeof unit.builtUpAreaSqm === "number" &&
    !Number.isNaN(unit.builtUpAreaSqm) &&
    unit.builtUpAreaSqm > 0
      ? unit.builtUpAreaSqm
      : template &&
          typeof template.builtUpAreaSqm === "number" &&
          !Number.isNaN(template.builtUpAreaSqm) &&
          template.builtUpAreaSqm > 0
      ? template.builtUpAreaSqm
      : template &&
          typeof template.netAreaSqm === "number" &&
          !Number.isNaN(template.netAreaSqm) &&
          template.netAreaSqm > 0
      ? template.netAreaSqm
      : null;
  if (a === null || a === undefined) return null;
  return Number(a);
}

// تعريف ألوان التمييز البصري حسب الحالة:
//   - available  = زمردي (متاحة للبيع — قابلة للنقر)
//   - reserved   = ذهبي / كهرماني (محجوزة — قابلة للنقر)
//   - الباقـي     = رمادي بسيط (مباعة / تحت الإنشاء / ملغاة .. إلخ) — باهتة وغـير قابلة للنقر
const STATUS_TINT: Record<ProjectUnitStatus, {
  dot: string;
  badge: string;
  hoverBorder?: string;
  bottomBar?: string;
  ring?: string;
}> = {
  available: {
    dot: "bg-emerald-500",
    badge:
      "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
    hoverBorder: "hover:border-emerald-300/90",
    bottomBar: "bg-emerald-500",
    ring: "focus-visible:ring-emerald-500/30",
  },
  reserved: {
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 border border-amber-200/80",
    hoverBorder: "hover:border-amber-300/90",
    bottomBar: "bg-amber-500",
    ring: "focus-visible:ring-amber-500/30",
  },
  sold: {
    dot: "bg-slate-400",
    badge: "bg-slate-50 text-slate-600 border border-slate-200/80",
  },
  under_construction: {
    dot: "bg-slate-400",
    badge: "bg-slate-50 text-slate-600 border border-slate-200/80",
  },
  delivered: {
    dot: "bg-slate-400",
    badge: "bg-slate-50 text-slate-600 border border-slate-200/80",
  },
  rented: {
    dot: "bg-slate-400",
    badge: "bg-slate-50 text-slate-600 border border-slate-200/80",
  },
  off_market: {
    dot: "bg-slate-500",
    badge: "bg-slate-100 text-slate-600 border border-slate-200/80",
  },
  cancelled: {
    dot: "bg-zinc-400",
    badge: "bg-slate-100 text-slate-500 border border-slate-200/80",
  },
};

export default function UnitCard({
  unit,
  template = null,
  href,
  onClick,
}: UnitCardProps) {
  const status = unit.status;
  const config = STATUS_TINT[status] ?? STATUS_TINT.cancelled;

  // ========== منطق قابلية النقر ==========
  // فقط المتاحة + المحجوزة قابلة للنقر.
  // الباقـي: باهت وغـير قابل للنصر تماماً.
  const interactive = status === "available" || status === "reserved";

  // ========== رابط الصفحة: إذا ما صار href ممرّر صريحًا، نستخرج من معرف الوحدة ==========
  const effectiveHref =
    href === undefined
      ? unit && unit.id
        ? `/units/${String(unit.id)}`
        : null
      : href;

  // ========== استخراج البيانات من مصادرها الصحيحة ==========
  const price = resolveUnitPrice(unit, template);
  const area = resolveUnitArea(unit, template);
  const currency = unit.currency || template?.currency || "ر.س";

  // بيانات النموذج المشتركة (إذا كانت الوحدة مربوطة):
  const unitType =
    (unit.unitType && UNIT_TYPE_LABELS[unit.unitType]) ||
    (template?.unitType && UNIT_TYPE_LABELS[template.unitType]) ||
    null;

  const bedroomsCount =
    typeof unit.bedroomsCount === "number"
      ? unit.bedroomsCount
      : template?.bedroomsCount;
  const bathroomsCount =
    typeof unit.bathroomsCount === "number"
      ? unit.bathroomsCount
      : template?.bathroomsCount;

  // عرض مختصر للغرف/النوع أسفل البطاقة (اختصار للتصميم — لا نزحم)
  // مثال: "3 غرف · 2 حمام · شقة عادية"
  const metaChips: string[] = [];
  if (bedroomsCount && bedroomsCount > 0) {
    metaChips.push(`${bedroomsCount} غرف`);
  }
  if (bathroomsCount && bathroomsCount > 0) {
    metaChips.push(`${bathroomsCount} حمام`);
  }
  if (unitType) {
    metaChips.push(unitType);
  }

  // ============= العنصر الخارجي =============
  // نستخدم طريقة عرض شرطي مباشرة (بدون متغيرات poly-morphic حساسة)
  // لأن نمط `Wrapper = Link as any` مع Next 16 لا يعمل بناءً بشكل موثوق.
  //  1) إذا كان هناك رابط صالح والحالة تفاعلية → نغلف بـ <Link> حقـيقـي مباشرة
  //  2) إذا كان تفاعلياً بدون رابط → نستخدم <button> مع onClick
  //  3) وإلا → <div> مع شارات عدم قابلية النقر
  const baseClassName = `
    group
    relative
    block
    w-full
    touch-manipulation
    select-none
    overflow-hidden
    rounded-[18px]
    border
    border-slate-200/80
    bg-white
    text-right
    shadow-[0_4px_18px_rgba(8,26,47,0.05)]
    transition-all
    duration-300
    focus-visible:outline-none
    focus-visible:ring-2
    ${config.ring || "focus-visible:ring-slate-300/60"}

    ${
      interactive
        ? `
          cursor-pointer
          active:scale-[0.99]
          hover:-translate-y-1
          hover:shadow-[0_14px_32px_rgba(8,26,47,0.10)]
          ${config.hoverBorder || ""}
        `
        : `
          cursor-default
          opacity-60
          saturate-[0.65]
          grayscale-[40%]
        `
    }
  `;

  const ariaLabelInteractive = `الوحدة ${unit.unitNumber} - ${
    UNIT_STATUS_LABELS[status] || status
  }`;
  const ariaLabelDisabled = `الوحدة ${unit.unitNumber} - ${
    UNIT_STATUS_LABELS[status] || status
  } — غير قابلة للنقر`;

  const cardContent = (
    <>
      {/* الصورة — دائماً من النموذج (أو صورة افتراضية لو غير مربوطة) */}
      <div
        className="
          relative
          aspect-[4/3]
          w-full
          overflow-hidden
          bg-[#f8fafc]
        "
      >
        <FallbackImage
          src={template?.coverImageUrl}
          alt={`مخطط الوحدة ${unit.unitNumber}`}
          fill
          sizes="
            (max-width: 768px) 50vw,
            260px
          "
          className={`
            object-contain
            p-2
            transition-transform
            duration-500

            ${interactive ? "group-hover:scale-[1.035]" : ""}
          `}
        />

        {/* Badge الحالة — أعلى يمين الصورة */}
        <div
          className={`
            absolute
            right-2
            top-2

            flex
            items-center
            gap-1.5

            rounded-full
            px-2.5
            py-1

            text-[10px]
            font-medium

            backdrop-blur-md

            sm:text-xs

            ${config.badge || UNIT_STATUS_BADGE_COLORS[status] || ""}
          `}
        >
          <span
            className={`
              h-1.5
              w-1.5
              rounded-full
              ${config.dot}
            `}
          />
          {UNIT_STATUS_LABELS[status] || status}
        </div>

        {/* لو الوحدة غير مربوطة بنموذج → نضيف شارة بسيطة فـي أسفل الصورة */}
        {!template && !unit.templateId ? (
          <div className="absolute inset-x-2 bottom-2 flex items-center justify-center">
            <span
              className="
                inline-flex
                items-center
                gap-1
                rounded-full
                bg-white/95
                px-2.5
                py-1
                text-[10px]
                font-medium
                text-rose-700
                ring-1
                ring-rose-200
              "
            >
              غير مربوطة بنموذج
            </span>
          </div>
        ) : null}
      </div>

      {/* المعلومات أسفل الصورة — نظيفة ومدمجة (لا زر داخل البطاقة) */}
      <div className="p-3 sm:p-4">
        {/* رقم الوحدة + المساحة */}
        <div className="flex items-end justify-between gap-2">
          <div>
            <span
              className="
                block
                text-[10px]
                text-[var(--muted)]
                sm:text-xs
              "
            >
              الوحدة
            </span>

            <span
              className="
                mt-0.5
                block
                text-lg
                font-medium
                leading-none
                text-[var(--navy)]

                sm:text-xl
              "
            >
              {unit.unitNumber}
            </span>
          </div>

          {area ? (
            <div
              className="
                flex
                items-center
                gap-1
                text-xs
                text-[var(--text-soft)]

                sm:text-sm
              "
            >
              <Maximize2
                size={13}
                strokeWidth={1.8}
                className="text-[var(--muted)]"
              />

              <span>{area}</span>

              <span className="text-[10px] text-[var(--muted)]">م²</span>
            </div>
          ) : null}
        </div>

        {/* بيانات النموذج المختصرة (غرف + حمام + نوع) إن وجدت */}
        {metaChips.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 sm:text-[12px]">
            {metaChips.map((chip, idx) => (
              <span
                key={`${chip}-${idx}`}
                className={idx < metaChips.length - 1 ? "after:ml-2.5 after:text-slate-200 after:content-['·']" : ""}
              >
                {chip}
              </span>
            ))}
          </div>
        ) : null}

        {/* فاصل + السعر (فقط إذا كان موجوداً) */}
        {price ? (
          <>
            <div className="my-3 h-px bg-slate-100" />

            <div className="flex items-baseline gap-1">
              <span
                className="
                  text-sm
                  font-medium
                  text-[var(--navy)]

                  sm:text-base
                "
              >
                {price.toLocaleString("ar-SA")}
              </span>

              <span className="text-[10px] text-[var(--muted)]">
                {currency}
              </span>
            </div>
          </>
        ) : null}
      </div>

      {/* لمسة تفاعلية هادئة (شريط سفل يظهر عند الـ Hover فقط للوحدات القابلة للنقر) */}
      {interactive && config.bottomBar ? (
        <span
          className={`
            absolute
            inset-x-0
            bottom-0
            h-[2px]
            origin-right
            scale-x-0
            transition-transform
            duration-300
            group-hover:scale-x-100

            ${config.bottomBar}
          `}
        />
      ) : null}
    </>
  );

  if (effectiveHref && interactive) {
    return (
      <Link
        href={effectiveHref}
        className={baseClassName}
        aria-label={ariaLabelInteractive}
      >
        {cardContent}
      </Link>
    );
  }

  if (interactive) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          onClick?.();
        }}
        className={baseClassName}
        aria-label={ariaLabelInteractive}
      >
        {cardContent}
      </button>
    );
  }

  return (
    <div
      className={baseClassName}
      aria-label={ariaLabelDisabled}
    >
      {cardContent}
    </div>
  );
}
