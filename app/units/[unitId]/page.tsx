import type { Metadata } from "next";
import { cache } from "react";
import UnitImageLightbox from "@/componets/ui/UnitImageLightbox";
import Link from "next/link";
import Image from "next/image";
import FallbackImage from "@/componets/ui/FallbackImage";
import { DEFAULT_IMAGE, getSpecificPhoto } from "@/lib/images";
import {
  ArrowLeft,
  Bed,
  Bath,
  Ruler,
  Compass,
  MapPin,
  Calendar,
  CheckCircle2,
  XCircle,
  BadgeInfo,
  Phone,
  MessageCircle,
  Building2,
  Car,
  Flower2,
  LayoutGrid,
  Package,
  Waves,
  Warehouse,
  ArrowUpDown,
  Sofa,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  BadgeDollarSign,
  Layers,
  KeyRound,
  Plug,
  Fan,
  Lightbulb,
  FileCheck,
  FileCode2,
  Droplets,
  Award,
  BriefcaseBusiness,
  CirclePercent,
} from "lucide-react";
import CTA from "@/componets/sections/CTA";
import { getUnitById } from "@/lib/data/unitsSupabase";
import { getTemplateById } from "@/lib/data/unitTemplatesSupabase";
import { applyContractsInventory, publicContractsInventory } from "@/lib/data/contractsPublication";
import { getProjectById } from "@/lib/data/projectsSupabase";
import {
  getAssetsByTemplateId,
  getAssetsByUnitId,
} from "@/lib/data/assetsSupabase";
import type {
  ProjectRecord,
  ProjectUnitRecord,
  UnitTemplateRecord,
  TemplateOrientation,
  ProjectAsset,
} from "@/lib/types/project";
import {
  UNIT_STATUS_LABELS,
  UNIT_STATUS_BADGE_COLORS,
  UNIT_TYPE_LABELS,
  TEMPLATE_ORIENTATION_LABELS,
  isDisplayableAsset,
  isProjectListedForSale,
  formatFloorLabel,
} from "@/lib/types/project";
import { CONTACT } from "@/lib/contact";

// ============================================================
// Helpers
// ============================================================
type UnitPageParams = {
  params: Promise<{ unitId: string }>;
};

export const dynamic = "force-dynamic";

const SAR_LABEL: Record<string, string> = {
  SAR: "ر.س",
  "ر.س": "ر.س",
  SR: "ر.س",
  USD: "$",
  AED: "د.إ",
};

function currencySymbol(c?: string | null): string {
  if (!c) return "ر.س";
  return SAR_LABEL[c] ?? c;
}

function formatPriceLong(value?: number, currency = "ر.س"): string {
  if (!value || value <= 0) return "—";
  return `${value.toLocaleString("ar-SA")} ${currency}`;
}

function extractArea(u: ProjectUnitRecord, t: UnitTemplateRecord | null): number {
  return (
    u.builtUpAreaSqm ||
    u.netAreaSqm ||
    t?.builtUpAreaSqm ||
    t?.netAreaSqm ||
    0
  );
}

function extractFinalPrice(
  u: ProjectUnitRecord,
  t: UnitTemplateRecord | null
): number | undefined {
  if (u.listingPrice && u.listingPrice > 0) return u.listingPrice;
  if (u.finalPrice && u.finalPrice > 0) return u.finalPrice;
  if (t && t.basePrice && t.basePrice > 0) return t.basePrice;
  return undefined;
}

function formatDateIsoNice(iso?: string): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

// ============================================================
// Data Loader
// ============================================================
type UnitPageData = {
  unit: ProjectUnitRecord;
  template: UnitTemplateRecord | null;
  project: ProjectRecord | null;
  currency: string;
  finalPrice?: number;
  area: number;
  pricePerSqm?: number;
  listedForSale: boolean;
  heroImages: string[];
  gallery: string[];
  templateBrochures: ProjectAsset[];
  floorPlanImages: ProjectAsset[];
};

const loadUnitPage = cache(async (unitId: string): Promise<UnitPageData | null> => {
  try {
    const storedUnit = unitId ? await getUnitById(unitId) : null;
    if (!storedUnit) return null;
    const contractsInventory = await publicContractsInventory(storedUnit.projectId);
    const unit = applyContractsInventory(storedUnit, contractsInventory);

    const templateId = unit.templateId ?? undefined;
    const template = templateId ? await getTemplateById(templateId) : null;

    const project = unit.projectId
      ? await getProjectById(unit.projectId).catch(() => null)
      : null;

    const templateAssets = templateId
      ? await getAssetsByTemplateId(templateId).then((assets) => assets.filter(isDisplayableAsset)).catch(() => [] as ProjectAsset[])
      : [] as ProjectAsset[];
    const unitAssets = await getAssetsByUnitId(unit.id).then((assets) => assets.filter(isDisplayableAsset)).catch(() => [] as ProjectAsset[]);

    const unitPhotos = unitAssets
      .filter((a) => a.assetType === "unit_photo")
      .sort((a, b) => {
        if (b.isPrimary !== a.isPrimary) return b.isPrimary ? 1 : -1;
        return a.sortOrder - b.sortOrder;
      })
      .map((a) => a.publicUrl);

    const templateCovers = templateAssets
      .filter((a) => a.assetType === "unit_template_cover")
      .sort((a, b) => {
        if (b.isPrimary !== a.isPrimary) return b.isPrimary ? 1 : -1;
        return a.sortOrder - b.sortOrder;
      })
      .map((a) => a.publicUrl);

    const templateGallery = templateAssets
      .filter((a) => a.assetType === "unit_template_gallery")
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((a) => a.publicUrl);

    const unitGallery = unitAssets
      .filter((a) => a.assetType === "unit_photo")
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((a) => a.publicUrl);

    const heroSources = [...unitPhotos, ...templateCovers, ...templateGallery].filter(getSpecificPhoto);
    const fallbackCover = getSpecificPhoto(template?.coverImageUrl) ?? getSpecificPhoto(project?.coverImageUrl) ?? DEFAULT_IMAGE;
    const heroImages = heroSources.length > 0 ? heroSources : [fallbackCover];

    const allGallerySources = [...unitGallery, ...templateCovers, ...templateGallery].filter(getSpecificPhoto);
    const gallery = allGallerySources.length > 0 ? allGallerySources : heroImages;

    const templateBrochures = templateAssets.filter(
      (a) => a.assetType === "unit_template_brochure"
    );
    const floorPlanImages = templateAssets.filter(
      (a) => a.assetType === "unit_template_floor_plan"
    );

    const currency = currencySymbol(unit.currency || template?.currency || "SAR");
    const finalPrice = contractsInventory ? unit.listingPrice : extractFinalPrice(unit, template);
    const area = extractArea(unit, template);
    const pricePerSqm =
      finalPrice && area > 0 ? Math.round(finalPrice / area) : undefined;

    const listedForSale = contractsInventory ? unit.status === "available" : project ? isProjectListedForSale(project) : true;

    return {
      unit,
      template,
      project,
      currency,
      finalPrice,
      area,
      pricePerSqm,
      listedForSale,
      heroImages,
      gallery,
      templateBrochures,
      floorPlanImages,
    };
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: UnitPageParams): Promise<Metadata> {
  const { unitId } = await params;
  const data = await loadUnitPage(unitId);
  if (!data) return { robots: { index: false } };

  const { unit, project } = data;
  const title = ["الوحدة " + unit.unitNumber, project?.title, "مساكن الرفاهية"].filter(Boolean).join(" | ");
  return {
    title,
    alternates: { canonical: "/units/" + encodeURIComponent(unit.id) },
  };
}

// ============================================================
// UI: Pill / Spec components
// ============================================================
function SpecRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-3 last:border-b-0">
      <div className="flex items-center gap-2.5 text-[13px] text-slate-600">
        {icon ? (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
            {icon}
          </span>
        ) : null}
        <span className="font-medium">{label}</span>
      </div>
      <div className="text-[13.5px] font-semibold text-slate-900 text-left">
        {value || "—"}
      </div>
    </div>
  );
}

function Amenity({
  icon,
  label,
  ok,
}: {
  icon: React.ReactNode;
  label: string;
  ok: boolean;
}) {
  return (
    <div
      className={`
        flex
        items-center
        gap-3
        rounded-[16px]
        border
        px-3.5
        py-2.5
        transition-all
        ${
          ok
            ? "border-emerald-100 bg-emerald-50/60"
            : "border-slate-200 bg-slate-50/70 opacity-60"
        }
      `}
    >
      <div
        className={`
          flex
          h-8
          w-8
          shrink-0
          items-center
          justify-center
          rounded-xl
          ${
            ok
              ? "bg-white text-emerald-600 shadow-sm"
              : "bg-white text-slate-400"
          }
        `}
      >
        {ok ? icon : <XCircle size={15} />}
      </div>
      <span
        className={`
          text-[12.5px]
          font-medium
          ${ok ? "text-slate-800" : "line-through decoration-slate-300 text-slate-500"}
        `}
      >
        {label}
      </span>
    </div>
  );
}

// ======= بند الضمان =======
type WarrantyTone = "primary" | "emerald" | "amber" | "slate" | "sky";

function WarrantyItem({
  icon,
  title,
  description,
  duration,
  tone = "slate",
  pending = false,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  duration?: string;
  tone?: WarrantyTone;
  pending?: boolean;
}) {
  const toneRing: Record<WarrantyTone, string> = {
    primary: "bg-[var(--primary-soft)] text-[var(--primary)] ring-1 ring-[var(--primary)]/20",
    emerald: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200",
    amber: "bg-amber-50 text-amber-600 ring-1 ring-amber-200",
    slate: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
    sky: "bg-sky-50 text-sky-600 ring-1 ring-sky-200",
  };
  const durationToneText: Record<WarrantyTone, string> = {
    primary: "text-[var(--primary)]",
    emerald: "text-emerald-600",
    amber: "text-amber-600",
    slate: "text-slate-500",
    sky: "text-sky-600",
  };
  const durationToneRing: Record<WarrantyTone, string> = {
    primary: "bg-[var(--primary-soft)] text-[var(--primary)]",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    slate: "bg-slate-100 text-slate-500",
    sky: "bg-sky-50 text-sky-600",
  };

  return (
    <div
      className={`
        group
        relative
        flex
        h-full
        flex-col
        overflow-hidden
        rounded-[16px]
        border
        border-slate-200
        bg-white
        p-4
        shadow-[0_2px_10px_rgba(8,26,47,0.04)]
        transition-all
        duration-300
        hover:-translate-y-[1.5px]
        hover:border-[var(--primary)]/30
        hover:shadow-[0_8px_22px_rgba(8,26,47,0.08)]
      `}
    >
      {!pending && duration ? (
        <div
          aria-hidden
          className={`
            pointer-events-none
            absolute
            -left-16
            -top-16
            h-24
            w-24
            rounded-full
            opacity-60
            blur-2xl
            transition-opacity
            duration-300
            group-hover:opacity-90
            ${tone === "primary"
              ? "bg-[var(--primary)]/10"
              : tone === "emerald"
                ? "bg-emerald-400/20"
                : tone === "amber"
                  ? "bg-amber-400/20"
                  : tone === "sky"
                    ? "bg-sky-400/20"
                    : "bg-slate-300/30"}
          `}
        />
      ) : null}

      {/* الأيقونة فـي الأعلى */}
      <div className="relative">
        <div
          className={`
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-[14px]
            shadow-sm
            ${toneRing[tone]}
          `}
        >
          {icon}
        </div>
      </div>

      {/* العنوان + الوصف */}
      <div className="relative mt-4 flex min-h-0 flex-1 flex-col">
        <h4
          className={`
            text-[13.5px]
            font-extrabold
            leading-tight
            ${pending ? "text-slate-500" : "text-slate-900"}
          `}
        >
          {title}
        </h4>
        {description ? (
          <p className="mt-1.5 text-[11.5px] leading-5 text-slate-500">
            {description}
          </p>
        ) : null}

        {/* مدة الضمان كـ نص كبير مندمج (وليس زر) */}
        <div className="relative mt-4 flex items-center justify-start gap-2.5 border-t border-slate-100 pt-3.5">
          {duration ? (
            <>
              <span
                className={`
                  inline-flex
                  h-8
                  w-8
                  shrink-0
                  items-center
                  justify-center
                  rounded-[10px]
                  ${durationToneRing[tone]}
                `}
              >
                <ShieldCheck size={15} />
              </span>
              <div className="min-w-0">
                <div className={`text-[10px] font-semibold ${durationToneText[tone]} leading-none`}>
                  مدة الضمان
                </div>
                <div className={`mt-0.5 text-[20px] font-black leading-none ${durationToneText[tone]}`}>
                  {duration}
                </div>
              </div>
            </>
          ) : pending ? (
            <>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-slate-100 text-slate-500">
                <BadgeInfo size={15} />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-semibold text-slate-400 leading-none">
                  حالة الوثيقة
                </div>
                <div className="mt-0.5 text-[13.5px] font-bold leading-tight text-slate-500">
                  يُضاف عند تسليم النموذج
                </div>
              </div>
            </>
          ) : (
            <>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <CheckCircle2 size={15} />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-semibold text-emerald-600 leading-none">
                  مضمون
                </div>
                <div className="mt-0.5 text-[13.5px] font-bold leading-tight text-emerald-700">
                  ضمن باقة المشروع
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ======= بند الميزة (كارت عريض مميز) =======
function FeatureCard({
  icon,
  title,
  description,
  tone = "primary",
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  tone?: "primary" | "emerald";
}) {
  const theme =
    tone === "emerald"
      ? {
          from: "from-emerald-50",
          to: "to-white",
          ring: "bg-emerald-100 text-emerald-700",
          accent: "text-emerald-700",
          badge: "bg-emerald-600 text-white",
        }
      : {
          from: "from-[var(--primary-soft)]/60",
          to: "to-white",
          ring: "bg-[var(--primary-soft)] text-[var(--primary)]",
          accent: "text-[var(--primary)]",
          badge: "bg-[var(--primary)] text-white",
        };

  return (
    <div
      className={`
        relative
        overflow-hidden
        rounded-[20px]
        border
        border-slate-200
        bg-gradient-to-br
        ${theme.from}
        ${theme.to}
        p-6
        shadow-[0_8px_24px_rgba(8,26,47,0.06)]
      `}
    >
      <div aria-hidden className="pointer-events-none absolute -left-10 -top-10 h-28 w-28 rounded-full bg-white/50 blur-2xl" />
      <div className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold ${theme.badge}`}>
        <Award size={11} />
        ميزة حصرية
      </div>
      <div className="relative mt-5 flex items-start gap-4">
        <div
          className={`
            flex
            h-14
            w-14
            shrink-0
            items-center
            justify-center
            rounded-[18px]
            bg-white
            shadow-sm
            ring-1
            ring-white
            ${theme.accent}
          `}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <h4 className="text-[17px] font-extrabold leading-tight text-slate-900">
            {title}
          </h4>
          <p className="mt-1.5 text-[13px] leading-6 text-slate-600">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Page
// ============================================================
export default async function UnitDetailPage({ params }: UnitPageParams) {
  const { unitId } = await params;
  const data = await loadUnitPage(unitId);

  if (!data) {
    return (
      <main className="pt-32 pb-20 md:pt-36 md:pb-24">
        <div className="container-main">
          <div className="mx-auto mt-10 max-w-3xl rounded-[var(--radius-lg)] border border-rose-200 bg-rose-50 p-10 text-center">
            <BadgeInfo size={28} className="mx-auto text-rose-600" />
            <div className="mt-3 text-[16px] font-bold text-rose-900">
              هذه الوحدة غير متاحة أو ربما أزيلت
            </div>
            <p className="mx-auto mt-2 max-w-md text-[13px] leading-7 text-rose-800/90">
              قد تكون الوحدة مباعة أو ملغاة أو الرابط غير صحيح. يمكنك العودة
              لصفحة المشروع أو تصفح باقـي الوحدات المتاحة.
            </p>
            <Link
              href="/projects"
              className="mt-5 inline-flex items-center gap-1.5 rounded-2xl bg-[var(--primary)] px-5 py-2.5 text-[13px] font-medium text-white shadow-[0_8px_20px_rgba(10,102,255,0.22)] transition-all duration-200 hover:bg-[#074fd0]"
            >
              تصفح المشاريع
              <ArrowLeft size={13} />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const {
    unit,
    template,
    project,
    currency,
    finalPrice,
    area,
    pricePerSqm,
    listedForSale,
    heroImages,
    gallery,
    templateBrochures,
    floorPlanImages,
  } = data;

  const typeLabel =
    (unit.unitType && UNIT_TYPE_LABELS[unit.unitType]) ||
    (template?.unitType && UNIT_TYPE_LABELS[template.unitType]) ||
    "وحدة سكنية";

  const orientLabel: TemplateOrientation | undefined =
    (template?.orientation as TemplateOrientation | undefined) || undefined;
  const orientText = orientLabel
    ? TEMPLATE_ORIENTATION_LABELS[orientLabel]
    : undefined;

  const bedrooms = unit.bedroomsCount ?? template?.bedroomsCount ?? 0;
  const bathrooms = unit.bathroomsCount ?? template?.bathroomsCount ?? 0;

  const templateTitle = template?.title || unit.templateTitle || "نموذج الوحدة";

  const expectedDelivery = unit.expectedDeliveryDate;
  const actualDelivery = unit.actualDeliveryDate;
  const buildingName = unit.buildingName || project?.title || undefined;

  const statusBadge =
    UNIT_STATUS_BADGE_COLORS[unit.status] || "bg-slate-50 text-slate-700 border border-slate-200";
  const statusText = UNIT_STATUS_LABELS[unit.status] || "—";
  const interactive = unit.status === "available" || unit.status === "reserved";
  const canBeSold = listedForSale && interactive;
  const bookingMessage = [
  "السلام عليكم، أرغب فـي الاستفسار عن حجز الوحدة التالية:",
  "",
  `🏢 المشروع: ${project?.title || "غير محدد"}`,
  `🏠 رقم الوحدة: ${unit.unitNumber}`,
  `📐 النموذج: ${templateTitle}`,
  `🏬 الدور: ${formatFloorLabel(unit.floorNumber)}`,
  `📏 المساحة: ${
    area > 0 ? `${area} م²` : "غير محددة"
  }`,
  `🛏 غرف النوم: ${
    bedrooms > 0 ? bedrooms : "ستوديو"
  }`,
  `🚿 الحمامات: ${bathrooms}`,
  `🧭 الاتجاه: ${orientText || "غير محدد"}`,
  `💰 السعر: ${
    finalPrice
      ? formatPriceLong(
          finalPrice,
          currency
        )
      : "عند التواصل"
  }`,
  `📌 الحالة: ${statusText}`,
  "",
  "أرغب فـي معرفة تفاصيل الحجز والمتطلبات.",
].join("\n");

const whatsappBookingUrl = (() => {
  try {
    const url = new URL(
      CONTACT.whatsapp.sales
    );

    url.searchParams.set(
      "text",
      bookingMessage
    );

    return url.toString();
  } catch {
    return CONTACT.whatsapp.sales;
  }
})();

  // خريطة المرافق
  const amenities: Array<{ key: string; icon: React.ReactNode; label: string; ok: boolean }> = [
    { key: "parking",   icon: <Car size={16} />,       label: "موقف سيارات خاص",      ok: !!template?.hasParking },
    { key: "balcony",   icon: <Flower2 size={16} />,   label: "شرفة / بلكونة",        ok: !!template?.hasBalcony },
    { key: "garden",    icon: <Waves size={16} />,     label: "حديقة خاصة",            ok: !!template?.hasGarden },
    { key: "maid",      icon: <Package size={16} />,   label: "غرفة خادمة",            ok: !!template?.hasMaidRoom },
    { key: "storage",   icon: <Warehouse size={16} />, label: "مخزن / غرفة تعدين",     ok: !!template?.hasStorage },
    { key: "pool",      icon: <Waves size={16} />,     label: "مسبح خاص",              ok: !!template?.hasSwimmingPool },
    { key: "roof",      icon: <Layers size={16} />,    label: "تراس سطح / روف",        ok: !!template?.hasRoofTerrace },
    { key: "elevator",  icon: <ArrowUpDown size={16} />, label: "دخول مصعد مباشر",    ok: !!template?.hasElevatorAccess },
    { key: "furniture", icon: <Sofa size={16} />,      label: "مؤثثة بالكامل",         ok: !!template?.hasFurniture },
  ];

  return (
    <>
      <div className="unit-detail-design">
      <section className="unit-opening">
        <div className="unit-page-inner">
          <nav className="unit-breadcrumb" aria-label="مسار التصفح"><Link href="/projects">المشاريع</Link><span>/</span>{project && <><Link href={`/projects/${project.id}`}>{project.title}</Link><span>/</span></>}<span>الوحدة {unit.unitNumber}</span></nav>
          <div className="unit-title-row"><div><p className="unit-eyebrow">{project?.title || "مساكن الرفاهية"} / تفاصيل الوحدة</p><h1>{typeLabel} <span>رقم {unit.unitNumber}</span></h1><p className="unit-location"><MapPin size={15} />{project?.locationText || buildingName || "مساكن الرفاهية"}</p></div><span className={`unit-status ${statusBadge}`}>{statusText}</span></div>
          <div className="unit-hero-layout">
            <div className="unit-visuals"><div className="unit-main-photo"><UnitImageLightbox images={heroImages} startIndex={0} alt={`صور الوحدة ${unit.unitNumber} — ${templateTitle}`} priority /><span className="unit-image-caption">{heroImages.length} صورة / اضغط للتكبير</span></div>{heroImages.length > 1 && <div className="unit-thumbnails">{heroImages.slice(1,4).map((src,index) => <div key={`${src}-${index}`}><UnitImageLightbox images={heroImages} startIndex={index+1} alt={`الوحدة ${unit.unitNumber} — صورة ${index+2}`} /></div>)}</div>}</div>
            <aside className="unit-decision" aria-label="السعر والاستفسار"><p className="unit-eyebrow">مساحتك القادمة / {templateTitle}</p><span className="unit-price-label">{finalPrice ? "السعر الإجمالي" : "تفاصيل السعر"}</span><div className="unit-full-price">{finalPrice ? formatPriceLong(finalPrice,currency) : "تواصل لمعرفة السعر"}</div>{pricePerSqm ? <p className="unit-price-per-meter">{pricePerSqm.toLocaleString("ar-SA")} {currency} / م²</p> : null}<dl className="unit-key-facts"><div><dt><Ruler size={16} />المساحة</dt><dd>{area > 0 ? `${area} م²` : "غير محددة"}</dd></div><div><dt><Bed size={16} />غرف النوم</dt><dd>{bedrooms > 0 ? bedrooms : "ستوديو / غير محدد"}</dd></div><div><dt><Bath size={16} />دورات المياه</dt><dd>{bathrooms > 0 ? bathrooms : "غير محدد"}</dd></div><div><dt><Building2 size={16} />الدور</dt><dd>{formatFloorLabel(unit.floorNumber)}</dd></div></dl>{!canBeSold && <p className="unit-availability-note">{listedForSale ? "الوحدة ليست متاحة للحجز حاليًا. تواصل للاستفسار عن البدائل." : "المشروع غير مطروح للبيع حاليًا. يمكنك التواصل للتعرّف على التفاصيل."}</p>}<a href={whatsappBookingUrl} target="_blank" rel="noopener noreferrer" className="unit-primary-action"><MessageCircle size={18} />{canBeSold ? "استفسر عن هذه الوحدة" : "تعرّف على التفاصيل"}<ArrowLeft size={17} /></a><a href={CONTACT.tel.sales} className="unit-phone-action"><Phone size={16} />تحدّث مع المبيعات <span dir="ltr">{CONTACT.phones.sales}</span></a><p className="unit-decision-note">يُؤكَّد السعر والتوفر والمواصفات مع فريق المبيعات. الاستفسار لا يُعدّ حجزًا.</p>{expectedDelivery && <p className="unit-delivery"><Calendar size={15} />التسليم المتوقع: {formatDateIsoNice(expectedDelivery)}</p>}</aside>
          </div>
        </div>
      </section>
      <nav className="unit-section-nav" aria-label="استكشف تفاصيل الوحدة"><div className="unit-page-inner"><a href="#unit-overview">عن الوحدة</a><a href="#specs">المواصفات</a><a href="#unit-gallery">الصور والمخططات</a>{floorPlanImages.length > 0 && <a href="#unit-floorplans">مخطط الوحدة</a>}<a href={whatsappBookingUrl} target="_blank" rel="noopener noreferrer">استفسر الآن <ArrowLeft size={14} /></a></div></nav>
      {templateBrochures.length > 0 && (
        <section className="unit-extra-media unit-page-inner" aria-label="كتيّبات الوحدة">
          <div className="unit-brochures">
            {templateBrochures.map((file) => (
              <a key={file.id} href={file.publicUrl} target="_blank" rel="noopener noreferrer">
                <FileCheck size={18} />{file.title || "كتيّب الوحدة"}<ArrowLeft size={16} />
              </a>
            ))}
          </div>
        </section>
      )}
      {/* ======= نبذة + وصف تفصيلي ======= */}
      {(template?.description || template?.shortDescription || project) && (
        <section id="unit-overview" className="pt-6 md:pt-10">
          <div className="container-main grid gap-8 lg:grid-cols-3 lg:gap-10">
            <div className="lg:col-span-2">
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-[var(--accent)]" />
                <span className="text-xs tracking-wide text-[var(--muted)] md:text-sm">
                  وصف الوحدة
                </span>
              </div>
              <h3 className="section-title !text-[28px] md:!text-[32px]">
                مساحات مدروسة، تصميم يعكس أسلوب حياتك
              </h3>
              {template?.shortDescription ? (
                <p className="mt-4 text-[14.5px] font-semibold leading-8 text-slate-800 md:text-[15.5px]">
                  {template.shortDescription}
                </p>
              ) : null}
              {template?.description ? (
                <div className="mt-3 space-y-3 text-[13.5px] leading-8 text-slate-600 md:text-[14.5px]">
                  {template.description
                    .split(/\n\s*\n/)
                    .filter((p) => p.trim().length)
                    .map((p, i) => (
                      <p key={i}>{p.trim()}</p>
                    ))}
                </div>
              ) : (
                <p className="mt-4 text-[13.5px] leading-8 text-slate-600 md:text-[14.5px]">
                  تم تصميم هذه الوحدة بعناية فائقة لضمان أفضل استغلال للمساحات
                  مع توفـير إحساس بالراحة والهدوء لكل. المساحات مفتوحة
                  التخطيط لضمان دخول الإضاءة الطبيعية والتهوية المثلى.
                </p>
              )}
            </div>

            {/* معلومات سريعة عن المشروع (أكثر من جهة) */}
            <div>
              <div
                className="
                  rounded-[22px]
                  border
                  border-slate-200
                  bg-white
                  p-6
                  shadow-[var(--shadow-sm)]
                "
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <MapPin size={16} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-500">
                      موقع المشروع
                    </div>
                    <div className="text-[13.5px] font-bold text-slate-900 line-clamp-2">
                      {project?.locationText || buildingName || "يتم تحديث الموقع قريباً"}
                    </div>
                  </div>
                </div>
                <div className="mt-5 space-y-0.5">
                  <SpecRow
                    label="المشروع / المبني"
                    value={buildingName || "—"}
                    icon={<Building2 size={14} />}
                  />
                  <SpecRow
                    label="رقم الوحدة"
                    value={unit.unitNumber}
                    icon={<LayoutGrid size={14} />}
                  />
                  <SpecRow
                    label="الدور"
                    value={`الدور ${formatFloorLabel(unit.floorNumber)}`}
                    icon={<Layers size={14} />}
                  />
                  <SpecRow
                    label="الواجهة / الاتجاه"
                    value={orientText || "سيتم التحديد"}
                    icon={<Compass size={14} />}
                  />
                  <SpecRow
                    label="تاريخ التسليم المتوقع"
                    value={formatDateIsoNice(expectedDelivery)}
                    icon={<Calendar size={14} />}
                  />
                  <SpecRow
                    label="تاريخ التسليم الفعلي"
                    value={actualDelivery ? formatDateIsoNice(actualDelivery) : "—"}
                    icon={<CheckCircle2 size={14} />}
                  />
                  <SpecRow
                    label="عملة الدفع"
                    value={`${currency} — ${unit.currency || "SAR"}`}
                    icon={<BadgeDollarSign size={14} />}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ======= المواصفات التفصيلية + المرافق ======= */}
      <section id="specs" className="pt-14 md:pt-20">
        <div className="container-main grid gap-8 lg:grid-cols-2 lg:gap-10">
          {/* المواصفات الفنية */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-[var(--accent)]" />
              <span className="text-xs tracking-wide text-[var(--muted)] md:text-sm">
                المواصفات الفنية
              </span>
            </div>
            <h3 className="section-title !text-[26px] md:!text-[28px]">
              كل تفاصيل الوحدة فـي مكان واحد
            </h3>

            <div
              className="
                mt-6
                rounded-[22px]
                border
                border-slate-200
                bg-white
                px-5
                py-1.5
                shadow-[var(--shadow-sm)]
              "
            >
              <SpecRow
                label="نوع الوحدة"
                value={typeLabel}
                icon={<LayoutGrid size={14} />}
              />
              <SpecRow
                label="رخصة / كود النموذج"
                value={
                  template?.code || unit.templateCode || `${templateTitle}-${unit.unitNumber}`
                }
                icon={<BadgeInfo size={14} />}
              />
              <SpecRow
                label="غرف النوم"
                value={bedrooms > 0 ? `${bedrooms} غرف` : "ستوديو (مفتوح)"}
                icon={<Bed size={14} />}
              />
              <SpecRow
                label="عدد الحمامات"
                value={`${bathrooms} حمام`}
                icon={<Bath size={14} />}
              />
              <SpecRow
                label="المساحة المبنية"
                value={
                  (unit.builtUpAreaSqm || template?.builtUpAreaSqm)
                    ? `${unit.builtUpAreaSqm || template?.builtUpAreaSqm} م²`
                    : "—"
                }
                icon={<Ruler size={14} />}
              />
              <SpecRow
                label="المساحة الصافـية"
                value={
                  (unit.netAreaSqm || template?.netAreaSqm)
                    ? `${unit.netAreaSqm || template?.netAreaSqm} م²`
                    : "—"
                }
                icon={<Ruler size={14} />}
              />
              <SpecRow
                label="عدد الأدوار داخل الوحدة"
                value={
                  (template?.floorCountTemplate ?? 1) > 1
                    ? `${template?.floorCountTemplate} أدوار (دوبلكس / تريبلكس)`
                    : "دور واحد (مستوٍ)"
                }
                icon={<Layers size={14} />}
              />
              <SpecRow
                label="الاتجاه / الواجهة"
                value={orientText || "سيتم الإعلان لاحقاً"}
                icon={<Compass size={14} />}
              />
              <SpecRow
                label="السعر الإجمالي"
                value={
                  finalPrice
                    ? formatPriceLong(finalPrice, currency)
                    : "يتم تحديده عند التواصل"
                }
                icon={<BadgeDollarSign size={14} />}
              />
              {pricePerSqm ? (
                <SpecRow
                  label="متوسط سعر المتر"
                  value={`${pricePerSqm.toLocaleString("ar-SA")} ${currency}/م²`}
                  icon={<TrendingUp size={14} />}
                />
              ) : null}
            </div>
          </div>

          {/* المرافق والخيارات */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-[var(--accent)]" />
              <span className="text-xs tracking-wide text-[var(--muted)] md:text-sm">
                المرافق والخيارات
              </span>
            </div>
            <h3 className="section-title !text-[26px] md:!text-[28px]">
              مرافق الوحدة — كل ما تحتاجه تحت سقف واحد
            </h3>

            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {amenities.map((a) => (
                <Amenity key={a.key} icon={a.icon} label={a.label} ok={a.ok} />
              ))}
            </div>

            {/* Summary للأماكن المتوفرة */}
            <div
              className="
                mt-6
                flex
                flex-wrap
                items-center
                gap-3
                rounded-2xl
                border
                border-emerald-100
                bg-emerald-50/60
                p-4
              "
            >
              <div
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-white
                  text-emerald-600
                  shadow-sm
                "
              >
                <CheckCircle2 size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-[12.5px] font-bold text-emerald-900">
                  {amenities.filter((a) => a.ok).length} من {amenities.length} مرافق
                  متوفرة فـي هذه الوحدة
                </div>
                <div className="mt-0.5 text-[11.5px] font-medium text-emerald-800/80">
                  للتأكد من التفاصيل الدقـيقة أو طلب تعديلات، يرجى التواصل مع
                  فريق المبيعات.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======= الضمانات والوثائق ======= */}
      <section className="pt-14 md:pt-20">
        <div className="container-main">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-[var(--accent)]" />
            <span className="text-xs tracking-wide text-[var(--muted)] md:text-sm">
              الضمانات والوثائق
            </span>
          </div>
          <h3 className="section-title !text-[26px] md:!text-[30px]">
            أمان وثقة — كل ما تحتاجه مع ضمانات شاملة
          </h3>
          <p className="mt-3 max-w-2xl text-[13.5px] leading-7 text-slate-600 md:text-[14.5px]">
            جميع الوحدات مصممة وفقاً لأعلى المعايير المحلية، مع ضمانات رسمية
            تغطي كافة التجهيزات والأنشطة الإنشائية لكي تنعم براحة بال تامة.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {/* 1. ضمان مفاتيح وافـياش وأدوات كهربائية */}
            <WarrantyItem
              icon={<KeyRound size={18} />}
              title="الأجهزة الكهربائية والوافـياش"
              description="جميع مفاتيح الإضاءة، القوابس، الوافـياش، ودوائر القواطع بالكامل."
              duration="25 سنة"
              tone="primary"
            />

            {/* 2. ضمان أدوات صحية */}
            <WarrantyItem
              icon={<Bath size={18} />}
              title="الأدوات الصحية"
              description="خزائن الحمامات، الأحواض، مغاسل اليدين، فتحات التصريف والتركيبات المائية."
              duration="سنتين"
              tone="sky"
            />

            {/* 3. ضمان مراوح وشفاطات */}
            <WarrantyItem
              icon={<Fan size={18} />}
              title="مراوح السقف والشفاطات"
              description="جميع مراوح التهوية والسقف مع شفاطات المطبخ والحمامات ودوائرها."
              duration="سنتين"
              tone="amber"
            />

            {/* 4. ضمان لمبات */}
            <WarrantyItem
              icon={<Lightbulb size={18} />}
              title="لمبات الإنارة"
              description="لمبات LED الداخلية والخارجية وجميع وحدات الإضاءة الزخرفـية."
              duration="سنتين"
              tone="amber"
            />

            {/* 5. تأمين الهيكل الإنشائي */}
            <WarrantyItem
              icon={<Building2 size={18} />}
              title="الهيكل الإنشائي"
              description="الأساسات الخرسانية، الأعمدة، الحوائط المسلحة، والأسقف الهيكلية."
              duration="10 سنوات"
              tone="primary"
            />

            {/* 6. شهادات أشغال */}
            <WarrantyItem
              icon={<FileCheck size={18} />}
              title="شهادات الأشغال الرسمية"
              description="شهادات الانتهاء من المقاول المعتمد مع مواصفات التنفـيذ."
              pending
              tone="slate"
            />

            {/* 7. مطابقة الكود السعودي للبناء */}
            <WarrantyItem
              icon={<FileCode2 size={18} />}
              title="الكود السعودي للبناء"
              description="الوحدة مطابقة بالكامل لاشتراطات SBC الخاصة بالسلامة والبناء المستدام."
              tone="emerald"
            />

            {/* 8. موقف خاص */}
            <WarrantyItem
              icon={<Car size={18} />}
              title="موقف سيارات خاص"
              description="مساحة وقوف مغلقة ومظللة مخصصة لكل وحدة داخل المبنى."
              tone="emerald"
            />

            {/* 9. خزانين علوي وسفلي */}
            <WarrantyItem
              icon={<Droplets size={18} />}
              title="خزانات المياه العلوي والسفلي"
              description="خزانان منفصلان بمواد عازلة ضد التآكل والتسريب مع تركيبات صمام الإغلاق."
              tone="sky"
            />

            {/* 10. القابس الكهربائية */}
            <WarrantyItem
              icon={<Plug size={18} />}
              title="قوابس ومفاتيح LeGrand"
              description="أجهزة كهربائية أصلية فئة LeGrand مع ضمان الشركة المصنعة."
              duration="25 سنة"
              tone="primary"
            />
          </div>

          {/* Summary البطاقة السفلية للضمانات */}
          <div
            className="
              mt-8
              flex
              flex-col
              gap-4
              rounded-[22px]
              border
              border-[var(--primary)]/15
              bg-gradient-to-br
              from-[var(--primary)]/10
              via-white
              to-white
              p-6
              sm:flex-row
              sm:items-center
              sm:justify-between
              sm:gap-8
            "
          >
            <div className="flex items-center gap-4">
              <div
                className="
                  flex
                  h-14
                  w-14
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-[var(--primary)]
                  text-white
                  shadow-[0_8px_20px_rgba(10,102,255,0.25)]
                "
              >
                <ShieldCheck size={24} />
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-extrabold text-slate-900">
                  باقة ضمانات شاملة لأكثر من 10 سنوات
                </div>
                <p className="mt-0.5 text-[12.5px] leading-6 text-slate-600">
                  تشمل كل تركيبات الوحدة — من الهيكل الإنشائي وصولاً لأصغر لمبة
                  وقابس كهربائي. يرجى التواصل مع المبيعات للحصول على شروط
                  الضمان الكاملة.
                </p>
              </div>
            </div>
            <div className="shrink-0">
              <Link
                href={whatsappBookingUrl}
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-2xl
                  bg-[var(--primary)]
                  px-5
                  py-3
                  text-[13px]
                  font-bold
                  text-white
                  shadow-[0_8px_22px_rgba(10,102,255,0.26)]
                  transition-all
                  hover:-translate-y-[1px]
                "
              >
                اطلب شروط الضمان الكاملة
                <ChevronRight size={12.5} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ======= المميزات الحصرية ======= */}
      <section className="pt-16 md:pt-22">
        <div className="container-main">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-[var(--accent)]" />
            <span className="text-xs tracking-wide text-[var(--muted)] md:text-sm">
              مميزات إضافـية
            </span>
          </div>
          <h3 className="section-title !text-[26px] md:!text-[30px]">
            خصائص حصرية تضاف مع كل وحدة
          </h3>
          <p className="mt-3 max-w-2xl text-[13.5px] leading-7 text-slate-600 md:text-[14.5px]">
            لا تقتصر مزايا الوحدة على ما بداخلها — بل نقدم لك خدمات متميزة
            بعد الشراء تكمل تجربة السكن بسلاسة وارتياح.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-7">
            <FeatureCard
              tone="primary"
              icon={<CirclePercent size={24} />}
              title="اشتراك اتحاد ملاك مجاني لمدة سنة كاملة"
              description="نقوم بسداد اشتراك اتحاد ملاك المبنى للسنة الأولى بالكامل بعد تسليم الوحدة، بدون أي رسوم إضافـية، بما يشمل صيانة الأجزاء المشتركة، تنظيف المناطق العامة، وخدمات الأمن والمحافظين."
            />
            <FeatureCard
              tone="emerald"
              icon={<BriefcaseBusiness size={24} />}
              title="خدمة تأجير متوفرة بعد الاستلام"
              description="إذا كنت مستثمراً أو تنوي استئجار الوحدة مستقبلاً، يوفّر لك فريقنا خدمة تأجير متكاملة تشمل التسويق، الفحص، وتحصيل الإيجار بعمولة تنافسية وشفافة."
            />
          </div>
        </div>
      </section>

      {/* ======= صور الوحدة ومعرض المخططات ======= */}
      <section id="unit-gallery" className="pt-16 md:pt-20">
        <div className="container-main">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-[var(--accent)]" />
            <span className="text-xs tracking-wide text-[var(--muted)] md:text-sm">
              معرض الصور والمخططات
            </span>
          </div>
          <h3 className="section-title !text-[26px] md:!text-[30px]">
            صور الوحدة ومعرض المخططات
          </h3>

          {/* شبكة صور المعرض */}
          {gallery.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((img, idx) => (
                <div
                  key={`gallery-${idx}`}
                  className="
                    relative
                    overflow-hidden
                    rounded-[18px]
                    border
                    border-slate-200
                    bg-white
                    shadow-[0_2px_12px_rgba(8,26,47,0.06)]
                    transition-all
                    duration-300
                    hover:-translate-y-[1.5px]
                    hover:shadow-[0_8px_22px_rgba(8,26,47,0.1)]
                  "
                >
                  <div className="relative aspect-[4/3] w-full">
                    <FallbackImage
                      src={img}
                      alt={`معرض الوحدة ${unit.unitNumber} — صورة ${idx + 1}`}
                      fill
                      className="object-cover"
                      unoptimized={/^https?:\/\//i.test(img)}
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          <span id="unit-floorplans" />
          {/* مخططات الطابق */}
          {floorPlanImages.length > 0 ? (
            <div id="floorplans" className="mt-12">
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-[var(--primary)]" />
                <span className="text-xs tracking-wide text-[var(--primary)] md:text-sm font-semibold">
                  مخططات الطابق
                </span>
              </div>
              <h4 className="text-[20px] font-extrabold leading-tight text-slate-900 md:text-[22px]">
                مخططات النموذج التفصيلية
              </h4>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {floorPlanImages.map((fp, idx) => (
                  <div
                    key={`fp-${fp.id}-${idx}`}
                    className="
                      relative
                      overflow-hidden
                      rounded-[18px]
                      border
                      border-[var(--primary)]/15
                      bg-white
                      p-1
                      shadow-[0_2px_12px_rgba(8,26,47,0.06)]
                      transition-all
                      duration-300
                      hover:-translate-y-[1.5px]
                      hover:shadow-[0_8px_22px_rgba(10,102,255,0.12)]
                    "
                  >
                    <div className="relative aspect-[4/3] w-full">
                      <Image
                        src={fp.publicUrl}
                        alt={fp.title || `مخطط الوحدة ${unit.unitNumber} — ${idx + 1}`}
                        fill
                        className="object-contain rounded-[14px] bg-slate-50"
                        unoptimized={/^https?:\/\//i.test(fp.publicUrl)}
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>
                    {fp.title ? (
                      <div className="p-3">
                        <div className="text-[12.5px] font-bold text-slate-800">
                          {fp.title}
                        </div>
                        {fp.description ? (
                          <div className="mt-1 text-[11px] text-slate-500 leading-5">
                            {fp.description}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* ======= CTA أسفل الصفحة ======= */}
      <section className="pt-16 pb-8 md:pt-20 md:pb-12">
        <div className="container-main">
          <CTA />
        </div>
      </section>


      </div>
    </>
  );
}



