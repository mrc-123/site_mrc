import "server-only";

import Link from "next/link";
import { ArrowUpLeft, BedDouble, Building2, Ruler } from "lucide-react";
import { getAssetsByProjectId } from "@/lib/data/assetsSupabase";
import { applyContractsInventory, publicContractsInventory } from "@/lib/data/contractsPublication";
import { createAdminClient } from "@/lib/supabase/admin";
import { isProjectListedForSale, UNIT_TYPE_LABELS, type ProjectRecord, type ProjectUnitStatus, type UnitType } from "@/lib/types/project";
import PortfolioImage from "@/componets/ui/PortfolioImage";
import { getProjectPhoto } from "@/componets/ui/ProjectPreviewCard";

const apartmentTypes = ["apartment", "studio", "duplex", "triplex", "penthouse"] satisfies UnitType[];
const number = new Intl.NumberFormat("ar-SA");

type FeaturedApartmentRow = {
  id: number;
  project_id: number;
  template_id: number;
  unit_number: string;
  floor_number: number;
  status: ProjectUnitStatus;
  final_price: number | null;
  currency: string | null;
  unit_type: UnitType;
  bedrooms_count: number | null;
  built_up_area_sqm: number | null;
  net_area_sqm: number | null;
  unit_sort_order: number;
};

async function loadFeaturedApartments(projects: ProjectRecord[]) {
  if (projects.length === 0) return [];

  const { data, error } = await createAdminClient()
    .from("v_project_units_with_template")
    .select("id,project_id,template_id,unit_number,floor_number,status,final_price,currency,unit_type,bedrooms_count,built_up_area_sqm,net_area_sqm,unit_sort_order")
    .in("project_id", projects.map((project) => project.id))
    .eq("is_featured", true)
    .eq("template_status", "active")
    .in("unit_type", apartmentTypes)
    .order("unit_sort_order")
    .order("id")
    .overrideTypes<FeaturedApartmentRow[], { merge: false }>();

  if (error) throw new Error(error.message);

  const projectIds = new Set((data ?? []).map((row) => String(row.project_id)));
  const projectsById = new Map(projects.map((project) => [String(project.id), project]));
  const inventory = new Map(await Promise.all(
    [...projectIds].map(async (id) => [id, await publicContractsInventory(id)] as const),
  ));

  const apartments = (data ?? []).flatMap((row) => {
    const project = projectsById.get(String(row.project_id));
    if (!project) return [];

    const published = inventory.get(String(project.id)) ?? null;
    if (!published && !isProjectListedForSale(project)) return [];

    const unit = applyContractsInventory({
      id: String(row.id),
      projectId: String(row.project_id),
      templateId: String(row.template_id),
      unitNumber: row.unit_number,
      floorNumber: row.floor_number,
      status: row.status,
      finalPrice: row.final_price == null ? undefined : Number(row.final_price),
      currency: row.currency || "SAR",
      unitType: row.unit_type,
      bedroomsCount: Number(row.bedrooms_count),
      builtUpAreaSqm: Number(row.built_up_area_sqm) || Number(row.net_area_sqm),
      isFeatured: true,
      sortOrder: row.unit_sort_order,
    }, published);

    return unit.status === "available" ? [{ project, unit }] : [];
  }).slice(0, 6);

  const coverProjectIds = new Set(apartments.map(({ unit }) => unit.projectId));
  const covers = new Map(await Promise.all(
    [...coverProjectIds].map(async (id) => [
      id,
      await getAssetsByProjectId(id, "unit_template_cover").catch(() => []),
    ] as const),
  ));

  return apartments.map(({ project, unit }) => ({
    project,
    unit,
    cover: covers.get(unit.projectId)?.find((asset) => asset.unitTemplateId === unit.templateId && asset.publicUrl)?.publicUrl,
  }));
}

export default async function FeaturedApartments({ projects }: { projects: ProjectRecord[] | null }) {
  const apartments = projects && await loadFeaturedApartments(projects).catch((error) => {
    console.error("Unable to load featured apartments", error);
    return null;
  });

  return (
    <section id="featured-apartments" aria-labelledby="featured-apartments-title" className="scroll-mt-28 border-y border-[#e5e5e5] bg-[#f6f6f4] py-14 sm:py-20">
      <div className="container-custom">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 id="featured-apartments-title" className="text-[28px] font-bold leading-[1.25] sm:text-[38px]">
            الشقق <span className="text-[var(--brand-heading)]">المميزة</span>
          </h2>
          <Link href="/projects" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
            تصفّح المشاريع <ArrowUpLeft size={17} aria-hidden="true" />
          </Link>
        </div>

        {apartments?.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {apartments.map(({ project, unit, cover }) => {
              const image = cover || getProjectPhoto(project.coverImageUrl);
              const type = unit.unitType && unit.unitType !== "apartment" ? UNIT_TYPE_LABELS[unit.unitType] : "شقة";
              const price = unit.finalPrice;
              const area = unit.builtUpAreaSqm ?? 0;
              const bedrooms = unit.bedroomsCount ?? 0;

              return (
                <li key={unit.id}>
                  <Link href={`/units/${encodeURIComponent(unit.id)}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#e5e5e5] bg-white transition-colors hover:border-[#999] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]">
                    <div className="relative isolate grid aspect-[4/3] place-items-center overflow-hidden bg-[#efefed]">
                      <Building2 size={36} strokeWidth={1} className="absolute -z-10 text-[#767676]" aria-hidden="true" />
                      <PortfolioImage src={image} title={cover ? `غلاف نموذج الوحدة ${unit.unitNumber}` : ""} featured={false} />
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <div>
                        <p className="text-sm text-[#595959]">{project.title}</p>
                        <h3 className="mt-1 text-2xl leading-snug font-bold">{type} <bdi>{unit.unitNumber}</bdi></h3>
                      </div>
                      {(area > 0 || bedrooms > 0) && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#595959]">
                          {area > 0 && <span className="inline-flex items-center gap-1.5"><Ruler size={15} aria-hidden="true" />{number.format(area)} م²</span>}
                          {bedrooms > 0 && <span className="inline-flex items-center gap-1.5"><BedDouble size={15} aria-hidden="true" />غرف النوم {number.format(bedrooms)}</span>}
                        </div>
                      )}
                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#e5e5e5] pt-3 text-sm font-medium">
                        <span>{price && price > 0 ? `${number.format(price)} ${unit.currency === "SAR" ? "ر.س" : unit.currency}` : "تفاصيل الشقة"}</span>
                        <ArrowUpLeft size={17} aria-hidden="true" />
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-xl border border-[#e5e5e5] bg-white px-5 py-5 text-sm text-[#595959]">
            {apartments ? "لا توجد شقق مميزة متاحة حاليًا." : "تعذّر تحميل الشقق المميزة حاليًا."}
          </p>
        )}
      </div>
    </section>
  );
}
