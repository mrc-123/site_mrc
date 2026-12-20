"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import FallbackImage from "./FallbackImage";
import {
  ChevronRight,
  Home,
  Bed,
  Bath,
  Ruler,
  Compass,
  MapPin,
} from "lucide-react";
import type {
  ProjectUnitRecord,
  ProjectUnitStatus,
  UnitTemplateRecord,
} from "@/lib/types/project";
import {
  UNIT_STATUS_LABELS,
  UNIT_STATUS_BADGE_COLORS,
  UNIT_TYPE_LABELS,
  TEMPLATE_ORIENTATION_LABELS,
  formatFloorLabel,
} from "@/lib/types/project";

// --- Helpers لصياغة البيانات ---
const formatPriceCompact = (value?: number, currency = "ر.س"): string => {
  if (!value || value <= 0) return "";
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    return `${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)} مليون ${currency}`;
  }
  if (value >= 100_000) {
    const k = Math.round(value / 1000);
    return `${k.toLocaleString("ar-SA")} ألف ${currency}`;
  }
  return `${value.toLocaleString("ar-SA")} ${currency}`;
};

const extractArea = (u: ProjectUnitRecord, t: UnitTemplateRecord | null) => {
  return u.builtUpAreaSqm || u.netAreaSqm || t?.builtUpAreaSqm || t?.netAreaSqm || 0;
};

const extractFinalPrice = (
  u: ProjectUnitRecord,
  t: UnitTemplateRecord | null
): number | undefined => {
  if (u.listingPrice && u.listingPrice > 0) return u.listingPrice;
  if (u.finalPrice && u.finalPrice > 0) return u.finalPrice;
  if (t && t.basePrice && t.basePrice > 0) return t.basePrice;
  return undefined;
};

// ================================================================
// MobileFloorRow — القالب الذي صممته أنت (دور واحد = صف جدول)
// ================================================================

export type MobileFloorUnit = {
  unit: ProjectUnitRecord;
  template: UnitTemplateRecord | null;
};

export type MobileFloorRow = {
  floorNumber: number | string;
  units: MobileFloorUnit[];
};

// ألوان خلفـيات الخلايا حسب حالة الوحدة (قائمة 8 حالات)
const statusStyles: Record<
  ProjectUnitStatus,
  {
    cellBg: string;
    cellText: string;
    cellBorder: string;
    dot: string;
    badge: string;
    isInteractive: boolean;
  }
> = {
  available: {
    cellBg: "bg-emerald-50",
    cellText: "text-slate-900",
    cellBorder: "border border-emerald-100",
    dot: "bg-emerald-500",
    badge: UNIT_STATUS_BADGE_COLORS.available,
    isInteractive: true,
  },
  reserved: {
    cellBg: "bg-amber-50",
    cellText: "text-slate-900",
    cellBorder: "border border-amber-100",
    dot: "bg-amber-500",
    badge: UNIT_STATUS_BADGE_COLORS.reserved,
    isInteractive: true,
  },
  sold: {
    cellBg: "bg-slate-100",
    cellText: "text-slate-400",
    cellBorder: "border border-slate-200",
    dot: "bg-rose-400 opacity-75",
    badge: UNIT_STATUS_BADGE_COLORS.sold,
    isInteractive: false,
  },
  under_construction: {
    cellBg: "bg-slate-100",
    cellText: "text-slate-500",
    cellBorder: "border border-slate-200",
    dot: "bg-slate-400 opacity-70",
    badge: UNIT_STATUS_BADGE_COLORS.under_construction,
    isInteractive: false,
  },
  delivered: {
    cellBg: "bg-slate-100",
    cellText: "text-slate-500",
    cellBorder: "border border-slate-200",
    dot: "bg-sky-400 opacity-70",
    badge: UNIT_STATUS_BADGE_COLORS.delivered,
    isInteractive: false,
  },
  rented: {
    cellBg: "bg-slate-100",
    cellText: "text-slate-500",
    cellBorder: "border border-slate-200",
    dot: "bg-violet-400 opacity-70",
    badge: UNIT_STATUS_BADGE_COLORS.rented,
    isInteractive: false,
  },
  off_market: {
    cellBg: "bg-slate-100",
    cellText: "text-slate-500",
    cellBorder: "border border-slate-200",
    dot: "bg-slate-500 opacity-70",
    badge: UNIT_STATUS_BADGE_COLORS.off_market,
    isInteractive: false,
  },
  cancelled: {
    cellBg: "bg-slate-100",
    cellText: "text-slate-500",
    cellBorder: "border border-slate-200",
    dot: "bg-zinc-500 opacity-70",
    badge: UNIT_STATUS_BADGE_COLORS.cancelled,
    isInteractive: false,
  },
};

// --- --- ---

// ================================================================
// Floor Units Table (مستقل — يعرض سطور الأدوار + Popover تفاصيل)
// ================================================================

export default function TableCard({
  floors,
}: {
  floors: MobileFloorRow[];
}) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {floors.map((row, idx) => (
        <FloorRowWithPopovers key={`${row.floorNumber}-${idx}`} row={row} />
      ))}
    </div>
  );
}

// --- --- --- Floor Row --- --- ---
function FloorRowWithPopovers({ row }: { row: MobileFloorRow }) {
  const totalUnits = row.units.length;
  return (
    <div
      className="
        w-full
        overflow-hidden
        rounded-[14px]
        border
        border-slate-200
        bg-white
      "
      dir="rtl"
    >
      <div className="flex w-full items-stretch">

        {/* خلية رقم الدور */}
        <div
          className="
            flex
            w-[48px]
            shrink-0
            flex-col
            items-center
            justify-center
            border-l
            border-slate-200
            bg-[var(--navy)]
            px-1
            py-2
            text-white
          "
        >
          <span className="text-[8px] leading-none text-white/55">
            الدور
          </span>

          <span className="mt-1 text-[15px] font-medium leading-none">
            {formatFloorLabel(row.floorNumber)}
          </span>
        </div>

        {/* خلايا الوحدات */}
        <div
          className="
            grid
            min-w-0
            flex-1
          "
          style={{
            gridTemplateColumns: `repeat(${totalUnits}, minmax(0, 1fr))`,
          }}
        >
          {row.units.map((mu, cellIdx) => (
            <div
              key={`${mu.unit.id || mu.unit.unitNumber}-${cellIdx}`}
              className="
                min-w-0
                border-l
                border-slate-200
                last:border-l-0
              "
            >
              <UnitCellPopover
                mu={mu}
                floorLabel={formatFloorLabel(row.floorNumber)}
                isFirstCell={cellIdx === 0}
                isLastCell={cellIdx === totalUnits - 1}
                unitsInRow={totalUnits}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- --- --- Unit Cell with Popover (Client State: open/close + Portal) --- --- ---
type PopoverCoords = {
  top: number;
  left: number;
  arrowOffset: number;
  placeAbove: boolean;
};

function UnitCellPopover({
  mu,
  floorLabel,
  isFirstCell,
  isLastCell,
  unitsInRow,
}: {
  mu: MobileFloorUnit;
  floorLabel?: string;
  isFirstCell?: boolean;
  isLastCell?: boolean;
  unitsInRow?: number;
}) {
  const { unit, template } = mu;
  const style = statusStyles[unit.status] || statusStyles.off_market;

  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  // --- أحجام الخط المساحية حسب عدد الوحدات فـي الصف (كلما زاد العدد قل حجم الخط) ---
  // يعطي هذه الأزواج: 2وحدات → كبير, 3→ متوسط, 4→ أصغر, 5+ → أصغر بأمان
  const density = Math.max(2, Math.min(8, unitsInRow ?? 3));
  // cellHeight: من 60px (لـ 2وحدات) إلى 46px (لـ 8وحدات)
  const cellH = Math.round(62 - (density - 2) * 2.4);
  // رقم الوحدة: 11px → 8px
  const numberPx = +(11.2 - (density - 2) * 0.55).toFixed(2);
  // اسم النموذج: 7.5px → 5.8px
  const templatePx = +(7.6 - (density - 2) * 0.32).toFixed(2);
  // موشر الحالة dot
  const dotW = Math.max(8, 12 - (density - 2) * 0.7);
  const dotH = Math.max(2, 3 - (density - 2) * 0.15);
  const dotTop = Math.max(3, 5 - (density - 2) * 0.3);

  // زوايا منحنية للخلايا الطرفـية لتتناسب مع الـ rounded-[14px] الخارجي (الاتجاه RTL)
  // أول خلية = أقصى اليمين → rounded-tr و rounded-br
  // آخر خلية = أقصى اليسار → rounded-tl و rounded-bl
  const cornerRadius = isFirstCell
    ? isLastCell
      ? "rounded-tr-[14px] rounded-br-[14px] rounded-tl-[14px] rounded-bl-[14px]"
      : "rounded-tr-[14px] rounded-br-[14px]"
    : isLastCell
      ? "rounded-tl-[14px] rounded-bl-[14px]"
      : "";

  const POPOVER_W = 300;
  const POPOVER_GAP = 12;
  const ARROW_SIZE = 16;

  const computeCoords = (): PopoverCoords => {
    const wrapper = wrapperRef.current;
    const rect = wrapper?.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;

    let cellW = 60;
    let cellH_local = 54;
    let cellLeft = 0;
    let cellTop = 0;
    let cellBottom = cellH_local;
    if (rect) {
      cellW = rect.width;
      cellH_local = rect.height;
      cellLeft = rect.left;
      cellTop = rect.top;
      cellBottom = rect.bottom;
    }

    const cellCenterX = cellLeft + cellW / 2;

    let left = cellCenterX - POPOVER_W / 2;
    const margin = 12;
    if (left < margin) left = margin;
    if (left + POPOVER_W > vw - margin) left = vw - margin - POPOVER_W;

    const spaceBelow = vh - cellBottom;
    const spaceAbove = cellTop;
    const placeAbove = spaceBelow < POPOVER_GAP + 160 && spaceAbove > spaceBelow;

    const top = placeAbove
      ? cellTop - POPOVER_GAP - 0
      : cellBottom + POPOVER_GAP;

    const arrowCenterX = cellCenterX - left;
    const arrowOffset = Math.max(
      ARROW_SIZE / 2 + 4,
      Math.min(POPOVER_W - ARROW_SIZE / 2 - 4, arrowCenterX)
    );

    return { top, left, arrowOffset, placeAbove };
  };

  // حساب موضع الـ Popover عند الفتح + عند resize / scroll
  useEffect(() => {
    if (!open) return;
    const update = () => {
      const c = computeCoords();
      setCoords(c);
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const reposition = window.setTimeout(update, 50);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      window.clearTimeout(reposition);
    };
  }, [open]);

  // إغلاق الـ Popover بالنقر خارج الخلية وخارج البطاقة
  useEffect(() => {
    if (!open) return;
    const isOutside = (targetNode: EventTarget | null): boolean => {
      const target = targetNode as Node;
      const insideWrapper = wrapperRef.current?.contains(target);
      const insidePopover = popoverRef.current?.contains(target);
      return !insideWrapper && !insidePopover;
    };
    function onMouseDown(e: MouseEvent) {
      if (isOutside(e.target)) setOpen(false);
    }
    function onTouchEnd(e: TouchEvent) {
      const t = e.changedTouches?.[0];
      if (!t) return;
      const el = document.elementFromPoint(t.clientX, t.clientY);
      if (el && isOutside(el)) setOpen(false);
    }
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const area = extractArea(unit, template);
  const price = extractFinalPrice(unit, template);
  const currency = unit.currency || template?.currency || "ر.س";
  const typeLabel =
    (unit.unitType && UNIT_TYPE_LABELS[unit.unitType]) ||
    (template?.unitType && UNIT_TYPE_LABELS[template.unitType]) ||
    "";
  const orientLabel =
    (template?.orientation &&
      TEMPLATE_ORIENTATION_LABELS[template.orientation]) ||
    "";
  const bedCount = unit.bedroomsCount ?? template?.bedroomsCount ?? 0;
  const bathCount = unit.bathroomsCount ?? template?.bathroomsCount ?? 0;
  const templateTitle = template?.title || unit.templateTitle || "—";
  const floorNumberText = floorLabel ?? String(unit.floorNumber ?? "");

  const interactive = style.isInteractive;

  const popoverContent =
    interactive && open && coords ? (
      <div
        ref={popoverRef}
        style={{
          position: "fixed",
          top: coords.top,
          left: coords.left,
          width: POPOVER_W,
          zIndex: 9999,
        }}
        className={`
          rounded-[18px]
          border
          border-slate-200
          bg-white
          p-3
          shadow-[0_16px_42px_rgba(8,26,47,0.22)]
          sm:w-[300px]
        `}
        role="dialog"
        aria-label={`تفاصيل الوحدة ${unit.unitNumber}`}
      >
        {/* سهم صغير */}
        <span
          style={{
            [coords.placeAbove ? "bottom" : "top"]: -ARROW_SIZE / 2,
            right: coords.arrowOffset - ARROW_SIZE / 2,
            transform: coords.placeAbove ? "rotate(225deg)" : "rotate(45deg)",
          }}
          className={`
            absolute
            h-4
            w-4
            border-l
            border-t
            border-slate-200
            bg-white
          `}
        />

        {/* ① صورة مخطط النموذج */}
        <div
          className="
            relative
            aspect-[5/3]
            w-full
            overflow-hidden
            rounded-[14px]
            border
            border-slate-200
            bg-slate-100
          "
        >
          <FallbackImage
            src={template?.coverImageUrl}
            alt={`مخطط ${templateTitle}`}
            fill
            className="object-cover"
            sizes="280px"
          />
          <span
            className={`
              pointer-events-none
              absolute
              left-2
              top-2
              inline-flex
              items-center
              gap-1
              rounded-full
              px-2
              py-0.5
              text-[10px]
              font-semibold
              ${style.badge}
            `}
          >
            <span
              className={`
                  h-1.5
                  w-1.5
                  rounded-full
                  ${style.dot}
                `}
            />
            {UNIT_STATUS_LABELS[unit.status]}
          </span>
        </div>

        {/* ② معلومات مختصرة أسفل الصورة */}
        <div className="mt-3 flex items-start justify-between gap-2">
          <div>
            <div className="text-[12px] text-slate-500">
              رقم الوحدة
              {floorNumberText ? ` • الدور ${floorNumberText}` : ""}
            </div>
            <div className="text-[17px] font-extrabold leading-tight text-slate-900">
              وحدة {unit.unitNumber}
            </div>
            <div className="mt-0.5 text-[12px] font-medium text-slate-700">
              {templateTitle}
              {typeLabel ? ` • ${typeLabel}` : ""}
            </div>
          </div>
          {price && price > 0 ? (
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-400">السعر</span>
              <span className="text-[14px] font-extrabold text-[var(--primary)]">
                {formatPriceCompact(price, currency)}
              </span>
            </div>
          ) : null}
        </div>

        {/* ③ بطاقة سريعة للمواصفات (Grid 2 أعمدة صغير) */}
        <div
          className="
            mt-3
            grid
            grid-cols-2
            gap-1.5
            rounded-[14px]
            border
            border-slate-200
            bg-slate-50/80
            p-2
          "
        >
          {bedCount > 0 ? (
            <SpecPill icon={<Bed size={12} />} text={`${bedCount} غرف`} />
          ) : null}
          {bathCount > 0 ? (
            <SpecPill icon={<Bath size={12} />} text={`${bathCount} حمامات`} />
          ) : null}
          {area > 0 ? (
            <SpecPill icon={<Ruler size={12} />} text={`${area} م²`} />
          ) : null}
          {orientLabel ? (
            <SpecPill icon={<Compass size={12} />} text={orientLabel} />
          ) : floorNumberText ? (
            <SpecPill
              icon={<MapPin size={12} />}
              text={`الدور ${floorNumberText}`}
            />
          ) : null}
        </div>

        {/* ④ زر عرض الوحدة */}
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
              }}
              className="
                touch-manipulation
                select-none
                flex-1
                rounded-2xl
                border
                border-slate-200
                bg-white
                px-3
                py-2
                text-[12px]
                font-semibold
                text-slate-700
                transition-colors
                active:scale-[0.985]
                hover:bg-slate-50
              "
            >
              إغلاق
            </button>

            {interactive ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const targetUrl = `/units/${String(unit.id)}`;
                  setOpen(false);
                  if (typeof window !== "undefined") {
                    window.setTimeout(() => {
                      router.push(targetUrl);
                    }, 0);
                  } else {
                    router.push(targetUrl);
                  }
                }}
                className="
                  touch-manipulation
                  select-none
                  flex-[1.6]
                  inline-flex
                  items-center
                  justify-center
                  gap-1.5
                  rounded-2xl
                  bg-[var(--primary)]
                  px-3
                  py-2
                  text-[12px]
                  font-bold
                  text-white
                  shadow-[0_6px_18px_rgba(10,102,255,0.24)]
                  transition-all
                  active:scale-[0.985]
                  hover:-translate-y-[1px]
                  hover:bg-[#084fd0]
                "
              >
                <Home size={12.5} />
                عرض الوحدة
                <ChevronRight size={12.5} className="opacity-90" />
              </button>
            ) : null}
          </div>
      </div>
    ) : null;

  const portalContainer = useMemo(
    () => (typeof document !== "undefined" ? document.body : null),
    []
  );

  return (
    <div
      ref={wrapperRef}
      className={`relative block w-full min-w-0`}
    >
      {/* --- خلية الجدول الأساسية (3 معلومات فقط: لون + رقم + نموذج) --- */}
      <button
        type="button"
        disabled={!interactive}
        onClick={(e) => {
          if (!interactive) return;
          e.preventDefault();
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-label={`الوحدة ${unit.unitNumber} — ${templateTitle}`}
        style={{ height: `${cellH}px` }}
        className={`
          touch-manipulation
          select-none
          relative
          flex
          w-full
          min-w-0
          flex-col
          items-center
          justify-center
          px-0.5
          py-1

          transition-colors
          duration-200

          ${style.cellBg}
          ${style.cellText}
          ${style.cellBorder}
          ${cornerRadius}

          ${
            interactive
              ? `
              cursor-pointer
              hover:brightness-[0.97]
              active:brightness-[0.94]
              active:scale-[0.99]
              focus:outline-none
              focus-visible:z-10
              focus-visible:ring-2
              focus-visible:ring-inset
              focus-visible:ring-[var(--primary)]
            `
              : `
              cursor-default
              opacity-50
              saturate-[0.25]
            `
          }
        `}
      >
        {/* مؤشر الحالة */}
        <span
          style={{
            top: `${dotTop}px`,
            width: `${dotW}px`,
            height: `${dotH}px`,
          }}
          className={`
            absolute
            right-1/2
            translate-x-1/2
            rounded-full
            ${style.dot}
          `}
        />

        {/* رقم الوحدة */}
        <span
          style={{ fontSize: `${numberPx}px` }}
          className="
            mt-[2px]
            max-w-full
            truncate
            font-medium
            leading-none
          "
        >
          {unit.unitNumber}
        </span>

        {/* اسم النموذج */}
        <span
          style={{ fontSize: `${templatePx}px` }}
          className="
            mt-[3px]
            max-w-full
            truncate
            px-0.5
            leading-none
            opacity-60
          "
          title={templateTitle}
        >
          {templateTitle}
        </span>
      </button>

      {/* --- Popover: نستخدم Portal لتجاوز overflow-hidden على الحاويات الأب --- */}
      {portalContainer && createPortal(popoverContent, portalContainer)}
    </div>
  );
}

function SpecPill({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <div
      className="
        flex
        items-center
        gap-1.5
        rounded-xl
        bg-white
        px-2
        py-1.5
        text-[11px]
        font-medium
        text-slate-700
        ring-1
        ring-slate-200
      "
    >
      <span className="text-[var(--primary)]">{icon}</span>
      {text}
    </div>
  );
}
