import type { Metadata } from "next";
import Link from "next/link";
import FallbackImage from "@/componets/ui/FallbackImage";
import { DEFAULT_IMAGE, getSpecificPhoto } from "@/lib/images";
import { notFound } from "next/navigation";
import { cache } from "react";
import {
  ArrowRight,
  ArrowUpLeft,
  MapPin,
  MessageCircle,
  BadgeInfo,
} from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { SITE_URL } from "@/lib/site-url";
import ProjectMap from "@/componets/ui/ProjectMap";
import UnitCard from "@/componets/ui/UnitCard";
import TableCard, {
  type MobileFloorRow,
} from "@/componets/ui/TableCard";
import { getProjectById } from "@/lib/data/projectsSupabase";
import { getUnitsByProjectId } from "@/lib/data/unitsSupabase";
import { applyContractsInventory, publicContractsInventory } from "@/lib/data/contractsPublication";
import ProjectBuildingViewer from "@/componets/sections/ProjectBuildingViewer";
import ProjectCoverPreview from "@/componets/sections/ProjectCoverPreview";
import ProjectMedia from "@/componets/sections/ProjectMedia";
import ProjectUnitView from "@/componets/sections/ProjectUnitView";
import { getTemplatesByProjectId } from "@/lib/data/unitTemplatesSupabase";
import { getAssetsByProjectId, getFloorPlansByTemplateIds } from "@/lib/data/assetsSupabase";
import type {
  ProjectRecord,
  ProjectUnitRecord,
  UnitTemplateRecord,
  ProjectAsset,
} from "@/lib/types/project";
import {
  isDisplayableAsset,
  isProjectListedForSale,
  TEMPLATE_ORIENTATION_LABELS,
} from "@/lib/types/project";

import { hasValidModelDimensions } from "@/lib/types/building-model";

type ProjectPageParams = {
  params: Promise<{ id: string }>;
};

export const dynamic = "force-dynamic";

const loadProject = cache(getProjectById);
const loadProjectAssets = cache((id: string) =>
  getAssetsByProjectId(id).then((assets) => assets.filter(isDisplayableAsset)).catch((): ProjectAsset[] => []),
);

function toPublicMedia({ id, title, assetType, publicUrl, mimeType, fileSizeBytes }: ProjectAsset) {
  return { id, title, assetType, publicUrl, mimeType, fileSizeBytes };
}

function projectPageUrl(id: string) {
  return SITE_URL + "/projects/" + encodeURIComponent(id);
}

export async function generateMetadata({ params }: ProjectPageParams): Promise<Metadata> {
  const { id } = await params;
  const project = await loadProject(id).catch(() => null);
  if (!project) return { robots: { index: false } };

  const assets = await loadProjectAssets(id);
  const cover = assets.find((asset) => asset.assetType === "cover" && asset.publicUrl);
  const image = getSpecificPhoto(cover?.publicUrl) ?? getSpecificPhoto(project.coverImageUrl) ?? DEFAULT_IMAGE;
  const title = `${project.title} | مساكن الرفاهية`;
  const location = project.locationText || project.city;
  const description = location
    ? `${location}. استكشف تفاصيل المشروع وصوره من مساكن الرفاهية.`
    : "استكشف تفاصيل المشروع وصوره من مساكن الرفاهية.";
  const url = projectPageUrl(project.id);
  const images = [{ url: image, alt: project.title }];

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "ar_SA", siteName: "مساكن الرفاهية", url, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

type UnitsWithTemplates = {
  units: ProjectUnitRecord[];
  templatesByUnit: Map<string | number, UnitTemplateRecord>;
};

// تجميع الوحدات حسب الدور لاستخدامها فـي سطور الجدول (جوال)
function buildFloors(
  units: ProjectUnitRecord[],
  templatesByUnit: Map<string | number, UnitTemplateRecord>
): MobileFloorRow[] {
  const byFloor = new Map<number, MobileFloorRow>();
  units.forEach((u) => {
    if (!u) return;
    const floor =
      typeof u.floorNumber === "number" && !Number.isNaN(u.floorNumber)
        ? u.floorNumber
        : 0;
    let row = byFloor.get(floor);
    if (!row) {
      row = { floorNumber: floor, units: [] };
      byFloor.set(floor, row);
    }
    const template =
      (u.id && templatesByUnit.get(String(u.id))) ||
      (u.id && templatesByUnit.get(Number(u.id))) ||
      null;
    row.units.push({ unit: u, template });
  });

  // فرز الأدوار تصاعدياً من الأكبر (الرووف) إلى الأصغر (الدور الأرضي) — أو العكس حسب الذوق:
  // نختار فرز تصاعدي عادي: 0 (أرضي), 1, 2, 3 ...
  const floors = Array.from(byFloor.values());
  floors.sort((a, b) => {
    const an = typeof a.floorNumber === "number" ? a.floorNumber : 0;
    const bn = typeof b.floorNumber === "number" ? b.floorNumber : 0;
    return an - bn;
  });

  // فرز الوحدات داخل كل دور حسب unitSequenceInFloor ثم رقم الوحدة
  floors.forEach((row) => {
    row.units.sort((a, b) => {
      const sa = a.unit.unitSequenceInFloor ?? 0;
      const sb = b.unit.unitSequenceInFloor ?? 0;
      if (sa !== sb) return sa - sb;
      // fallback على رقم الوحدة (إزالة أي حروف غير رقمية للفرز الصحيح لـ "101" / "102")
      const na = Number(String(a.unit.unitNumber).replace(/[^0-9]/g, "")) || 0;
      const nb = Number(String(b.unit.unitNumber).replace(/[^0-9]/g, "")) || 0;
      return na - nb;
    });
  });
  return floors;
}

// تحضير بيانات الوحدات + النماذج المرتبطة لها (UnitCard تتطلب نموذجاً اختيارياً لكل وحدة)
async function loadUnitsData(
  projectId: string
): Promise<UnitsWithTemplates | null> {
  try {
    const [units, templates] = await Promise.all([
      getUnitsByProjectId(projectId).catch(() => [] as ProjectUnitRecord[]),
      getTemplatesByProjectId(projectId).catch(
        () => [] as UnitTemplateRecord[]
      ),
    ]);

    if (!Array.isArray(units)) {
      return null;
    }

    // Map templateId -> Template للبحث السريع لكل وحدة
    const templateById = new Map<string | number, UnitTemplateRecord>();
    templates.forEach((t) => {
      if (t && t.id) {
        templateById.set(String(t.id), t);
        templateById.set(Number(t.id), t);
      }
    });

    // Map لكل وحدة -> النموذج الخاص بها (لو كانت مربوطة)
    const templatesByUnit = new Map<string | number, UnitTemplateRecord>();
    units.forEach((u) => {
      if (!u || !u.id) return;
      const tplKey =
        u.templateId === undefined || u.templateId === null || u.templateId === ""
          ? null
          : String(u.templateId);
      if (!tplKey) return;
      const tpl =
        templateById.get(tplKey) ||
        templateById.get(Number(tplKey)) ||
        null;
      if (tpl) {
        templatesByUnit.set(String(u.id), tpl);
        templatesByUnit.set(Number(u.id), tpl);
      }
    });

    return {
      units,
      templatesByUnit,
    };
  } catch {
    return null;
  }
}

export default async function ProjectDetailPage({
  params,
}: ProjectPageParams) {
  const { id } = await params;

  let project: ProjectRecord | null = null;
  let fetchError = false;
  try {
    project = id ? await loadProject(id) : null;
  } catch {
    fetchError = true;
  }

  if (fetchError) {
    return (
      <main className="pt-32 pb-20 md:pt-36 md:pb-24">
        <div className="container-main">
          <div className="mx-auto mt-10 max-w-3xl rounded-[var(--radius-lg)] border border-rose-200 bg-rose-50 p-10 text-center">
            <BadgeInfo size={28} className="mx-auto text-rose-600" />
            <div className="mt-3 text-[16px] font-bold text-rose-900">
              تعذّر تحميل بيانات المشروع حالياً
            </div>
            <div className="mx-auto mt-2 max-w-md text-[13px] leading-7 text-rose-800/90">
              حدث خطأ أثناء الاتصال بقاعدة البيانات — تأكد من الإعدادات أو أعد
              المحاولة لاحقاً.
            </div>
            <Link
              href="/projects"
              className="mt-5 inline-flex items-center gap-1.5 rounded-2xl bg-[var(--primary)] px-5 py-2.5 text-[13px] font-medium text-white shadow-[0_8px_20px_rgba(10,102,255,0.22)] transition-all duration-200 hover:bg-[#074fd0]"
            >
              العودة إلى قائمة المشاريع
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!project) {
    notFound();
  }

  // تحميل بيانات الوحدات + النماذج (مع try/catch داخلي حتى لا تتعطل الصفحة لو لم تكن هناك وحدات بعد)
  const [rawUnitsData, allAssets, contractsInventory] = await Promise.all([
    loadUnitsData(id),
    loadProjectAssets(id),
    publicContractsInventory(project.id),
  ]);
  let unitsData = rawUnitsData;
  if (rawUnitsData && contractsInventory) {
    const units = rawUnitsData.units.map((unit) => applyContractsInventory(unit, contractsInventory));
    unitsData = { ...rawUnitsData, units };
  }

  // جلب جميع أصول المشروع وتقسيمها

  const coverAssets = allAssets.filter((a) => a.assetType === "cover");
  const galleryAssets = allAssets.filter(
    (a) => a.assetType === "gallery" || a.assetType === "construction"
  );
  const imageAssets = [...coverAssets, ...galleryAssets].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  const seenImages = new Set<string>();
  const gallery = imageAssets.filter(({ publicUrl }) => {
    if (!publicUrl || seenImages.has(publicUrl)) return false;
    seenImages.add(publicUrl);
    return true;
  });
  const brochures: ProjectAsset[] = allAssets.filter(
    (a) => a.assetType === "brochure"
  );
  const floorPlans: ProjectAsset[] = allAssets.filter(
    (a) => a.assetType === "floor_plan"
  );
  const sitePlans: ProjectAsset[] = allAssets.filter(
    (a) => a.assetType === "site_plan"
  );
  const documentFiles = [...brochures, ...floorPlans, ...sitePlans].filter((asset) => asset.publicUrl);
  const roofUnits = project.hasRoofFloor ? project.roofUnits : 0;
  const modelConfig = project.buildingModel && hasValidModelDimensions(
    project.buildingModel, project.floorsCount, project.unitsPerFloor, roofUnits,
  ) ? project.buildingModel : undefined;
  const plansByTemplate = new Map<string, string>();
  const coversByTemplate = new Map<string, string>();
  if (modelConfig) {
    for (const asset of allAssets) {
      if (asset.assetType === "unit_template_cover" && asset.unitTemplateId && asset.publicUrl &&
        (!asset.mimeType || asset.mimeType.startsWith("image/")) &&
        !coversByTemplate.has(asset.unitTemplateId)) {
        coversByTemplate.set(asset.unitTemplateId, asset.publicUrl);
      }
    }
    const templateIds = [...new Set(
      (unitsData?.units ?? []).map((unit) => String(unit.templateId)).filter((id) => /^[1-9]\d*$/.test(id)),
    )];
    const templatePlans = await getFloorPlansByTemplateIds(templateIds).catch((): ProjectAsset[] => []);
    for (const asset of templatePlans) {
      if (
        asset.assetType === "unit_template_floor_plan" &&
        asset.unitTemplateId &&
        asset.publicUrl &&
        (!asset.mimeType || asset.mimeType.startsWith("image/")) &&
        !plansByTemplate.has(asset.unitTemplateId)
      ) {
        plansByTemplate.set(asset.unitTemplateId, asset.publicUrl);
      }
    }
  }

  const listedForSale = contractsInventory ? contractsInventory.size > 0 : isProjectListedForSale(project);
  const showModelSales = isProjectListedForSale(project);
  const originalUnits = new Map((rawUnitsData?.units ?? []).map((unit) => [String(unit.id), unit]));

  const showListPrices = !modelConfig || (showModelSales && listedForSale);
  const unitsForList = (unitsData?.units ?? []).map((unit): ProjectUnitRecord => ({
    id: unit.id,
    projectId: unit.projectId,
    templateId: unit.templateId,
    unitNumber: unit.unitNumber,
    floorNumber: unit.floorNumber,
    unitSequenceInFloor: unit.unitSequenceInFloor,
    status: unit.status,
    currency: unit.currency,
    isFeatured: unit.isFeatured,
    sortOrder: unit.sortOrder,
    templateTitle: unit.templateTitle,
    unitType: unit.unitType,
    bedroomsCount: unit.bedroomsCount,
    bathroomsCount: unit.bathroomsCount,
    builtUpAreaSqm: unit.builtUpAreaSqm,
    netAreaSqm: unit.netAreaSqm,
    listingPrice: showListPrices ? unit.listingPrice : undefined,
    finalPrice: showListPrices ? unit.finalPrice : undefined,
  }));
  const templatesByUnit = unitsData?.templatesByUnit ?? new Map<string | number, UnitTemplateRecord>();
  const templatesForList = showListPrices && !contractsInventory
    ? templatesByUnit
    : new Map(Array.from(templatesByUnit, ([id, template]) => [id, { ...template, basePrice: 0 }]));
  const floorsForList = buildFloors(unitsForList, templatesForList);
  const coverUrl = getSpecificPhoto(coverAssets.find((asset) => asset.publicUrl)?.publicUrl) ?? getSpecificPhoto(project.coverImageUrl);
  const hasMedia = gallery.length > 0 || documentFiles.length > 0;
  const shareText = [`*${project.title}*`, project.locationText || project.city, "", projectPageUrl(id)].join("\n");
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <ProjectCoverPreview cover={
      <FallbackImage src={coverUrl} alt="" fill preload sizes="100vw" className="object-cover" />
    }>

      <div className="container-main flex min-h-[55svh] flex-col items-start justify-end pb-7 pt-28 text-white md:pb-12 md:pt-36">
        <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-white underline-offset-4 hover:underline">
          <ArrowRight size={16} /> كل المشاريع
        </Link>
        <div className="mt-5 flex w-full flex-wrap items-end justify-between gap-x-12 gap-y-5">
          <div>
            <h1 className="text-[clamp(2.4rem,6.5vw,5.5rem)] font-medium leading-[1.12]">{project.title}</h1>
            {project.locationText && (
              <a href="#location" className="mt-3 inline-flex items-center gap-2 text-sm text-white underline-offset-4 hover:underline">
                <MapPin size={16} /> {project.locationText}
              </a>
            )}
          </div>
          <nav aria-label="أقسام المشروع" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white">
            <a href="#units" className="py-2 underline-offset-8 hover:underline">الوحدات</a>
            {hasMedia && <a href="#project-media" className="py-2 underline-offset-8 hover:underline">الصور والملفات</a>}
            <a href="#location" className="py-2 underline-offset-8 hover:underline">الموقع</a>
            <a href="#inquire" className="inline-flex items-center gap-2 border-b border-white/60 py-2 font-semibold">
              استفسر عن المشروع <ArrowUpLeft size={15} />
            </a>
            <a href={whatsappShareUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#a9cbb7] bg-[#e8f3eb] px-3 py-2 font-semibold text-[#15523b] transition-colors hover:bg-[#d7eadc]">
              <MessageCircle size={17} aria-hidden="true" />
              شارك عبر واتساب
            </a>
          </nav>
        </div>
      </div>

      <section id="units" aria-labelledby="units-title" className="container-main scroll-mt-28 rounded-2xl border border-white/25 bg-transparent p-4 md:p-8">
        <h2 id="units-title" className="mb-5 text-3xl font-medium text-white">وحدات المشروع</h2>
        <ProjectUnitView model={modelConfig && (
          <ProjectBuildingViewer
            projectTitle={project.title}
            config={modelConfig}
            listedForSale={showModelSales}
            floorsCount={project.floorsCount}
            unitsPerFloor={project.unitsPerFloor}
            roofUnits={roofUnits}
            units={(unitsData?.units ?? []).map((unit) => {
              const template = unitsData?.templatesByUnit.get(String(unit.id));
              const orientation = template?.orientation;
              const price = showModelSales && listedForSale ? unit.listingPrice ?? unit.finalPrice : undefined;
              const original = originalUnits.get(String(unit.id));
              const sitePrice = original?.listingPrice ?? original?.finalPrice;
              const previousPrice = contractsInventory && original?.currency === unit.currency &&
                price != null && price > 0 && sitePrice != null && Number.isFinite(sitePrice) && sitePrice > price
                ? sitePrice : undefined;
              return {
                id: String(unit.id),
                number: unit.unitNumber,
                floor: unit.floorNumber,
                sequence: unit.unitSequenceInFloor,
                status: unit.status,
                area: unit.netAreaSqm ?? unit.builtUpAreaSqm,
                orientation: orientation ? TEMPLATE_ORIENTATION_LABELS[orientation] : undefined,
                bedrooms: unit.bedroomsCount,
                price,
                previousPrice,
                currency: unit.currency,
                floorPlanUrl: plansByTemplate.get(String(unit.templateId)),
                templateCoverUrl: coversByTemplate.get(String(unit.templateId)),
              };
            })}
          />
        )}>
          {!listedForSale && <p className="mb-5 text-sm text-white">الوحدات غير مطروحة للبيع حاليًا.</p>}
          {unitsForList.length ? (
            <>
              <div className="md:hidden"><TableCard floors={floorsForList} /></div>
              <div className="hidden gap-5 md:grid md:grid-cols-2 lg:grid-cols-3">
                {unitsForList.map((unit) => (
                  <UnitCard key={unit.id || `${unit.unitNumber}-${unit.floorNumber}`} unit={unit}
                    template={templatesForList.get(String(unit.id)) ?? null} />
                ))}
              </div>
            </>
          ) : (
            <p className="border-t border-white/25 py-5 text-white">
              {unitsData ? "لا توجد وحدات معروضة لهذا المشروع حاليًا." : "تعذّر تحميل بيانات الوحدات حاليًا."}
            </p>
          )}
        </ProjectUnitView>
      </section>

      {hasMedia && (
        <ProjectMedia gallery={gallery.map(toPublicMedia)} files={documentFiles.map(toPublicMedia)} projectTitle={project.title} />
      )}

      <section id="location" aria-label="موقع المشروع" className="container-main mt-6 scroll-mt-28 md:mt-10">
        <ProjectMap project={project} title="موقع المشروع" />
      </section>

      <section id="inquire" aria-labelledby="inquiry-title" className="container-main mt-6 scroll-mt-28 rounded-2xl border border-white/25 bg-[#132431]/75 p-5 text-white md:mt-10 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h2 id="inquiry-title" className="text-3xl font-medium md:text-4xl">استفسر عن المشروع</h2>
          <div className="flex flex-wrap gap-3">
            <a href={CONTACT.whatsapp.sales} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-lg bg-[#f2eee3] px-5 py-3 text-sm font-semibold text-[#132431] transition-colors hover:bg-white">
              تواصل عبر واتساب <ArrowUpLeft size={17} />
            </a>
            <a href={CONTACT.tel.sales} className="rounded-lg border border-white/30 px-5 py-3 text-sm transition-colors hover:bg-white/10">
              اتصل بفريق المبيعات
            </a>
          </div>
        </div>
      </section>
    </ProjectCoverPreview>
  );
}
