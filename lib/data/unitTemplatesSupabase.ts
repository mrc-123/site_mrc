/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  getPrimaryCoverByProjectId,
  type AssetInsert,
  upsertAssetByType,
} from "@/lib/data/assetsSupabase";
import type {
  UnitTemplateRecord,
  UnitTemplateStatus,
  UnitType,
  TemplateOrientation,
  UnitTemplateStats,
} from "@/lib/types/project";

// ===== Constants =====
const TABLE = "unit_templates";
const STATS_VIEW = "v_unit_template_stats";

// ===== DB Row Type =====
type DbRow = Record<string, any>;

// ===== Row → Record Mapper =====
const rowToTemplate = (
  row: DbRow,
  opts?: { loadCover?: boolean }
): UnitTemplateRecord => {
  const base: UnitTemplateRecord = {
    id: String(row.id),
    projectId: String(row.project_id),
    title: row.title ?? "",
    code: row.code ?? "",
    unitType: (row.unit_type as UnitType) ?? "apartment",
    status: (row.status as UnitTemplateStatus) ?? "active",
    bedroomsCount: Number(row.bedrooms_count ?? 0),
    bathroomsCount: Number(row.bathrooms_count ?? 0),
    builtUpAreaSqm:
      row.built_up_area_sqm !== undefined && row.built_up_area_sqm !== null
        ? Number(row.built_up_area_sqm)
        : undefined,
    netAreaSqm:
      row.net_area_sqm !== undefined && row.net_area_sqm !== null
        ? Number(row.net_area_sqm)
        : undefined,
    floorCountTemplate: Number(row.floor_count_template ?? 1),
    hasParking: !!row.has_parking,
    hasBalcony: !!row.has_balcony,
    hasGarden: !!row.has_garden,
    hasMaidRoom: !!row.has_maid_room,
    hasStorage: !!row.has_storage,
    hasSwimmingPool: !!row.has_swimming_pool,
    hasRoofTerrace: !!row.has_roof_terrace,
    hasElevatorAccess: !!row.has_elevator_access,
    hasFurniture: !!row.has_furniture,
    orientation: (row.orientation as TemplateOrientation) ?? undefined,
    basePrice: Number(row.base_price ?? 0),
    currency: row.currency ?? "SAR",
    shortDescription: row.short_description ?? undefined,
    description: row.description ?? undefined,
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: row.created_at ? new Date(row.created_at).getTime() : undefined,
    updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : undefined,
  };
  return base;
};

// ===== Record → DB Insert =====
const templateToRow = (
  t: Partial<UnitTemplateRecord>
): Record<string, any> => ({
  ...(t.projectId !== undefined && { project_id: Number(t.projectId) }),
  ...(t.title !== undefined && { title: t.title }),
  ...(t.code !== undefined && { code: t.code }),
  ...(t.unitType !== undefined && { unit_type: t.unitType }),
  ...(t.status !== undefined && { status: t.status }),
  ...(t.bedroomsCount !== undefined && { bedrooms_count: t.bedroomsCount }),
  ...(t.bathroomsCount !== undefined && { bathrooms_count: t.bathroomsCount }),
  ...(t.builtUpAreaSqm !== undefined && {
    built_up_area_sqm: t.builtUpAreaSqm,
  }),
  ...(t.netAreaSqm !== undefined && { net_area_sqm: t.netAreaSqm }),
  ...(t.floorCountTemplate !== undefined && {
    floor_count_template: t.floorCountTemplate,
  }),
  ...(t.hasParking !== undefined && { has_parking: t.hasParking }),
  ...(t.hasBalcony !== undefined && { has_balcony: t.hasBalcony }),
  ...(t.hasGarden !== undefined && { has_garden: t.hasGarden }),
  ...(t.hasMaidRoom !== undefined && { has_maid_room: t.hasMaidRoom }),
  ...(t.hasStorage !== undefined && { has_storage: t.hasStorage }),
  ...(t.hasSwimmingPool !== undefined && {
    has_swimming_pool: t.hasSwimmingPool,
  }),
  ...(t.hasRoofTerrace !== undefined && {
    has_roof_terrace: t.hasRoofTerrace,
  }),
  ...(t.hasElevatorAccess !== undefined && {
    has_elevator_access: t.hasElevatorAccess,
  }),
  ...(t.hasFurniture !== undefined && { has_furniture: t.hasFurniture }),
  ...(t.orientation !== undefined && { orientation: t.orientation }),
  ...(t.basePrice !== undefined && { base_price: t.basePrice }),
  ...(t.currency !== undefined && { currency: t.currency }),
  ...(t.shortDescription !== undefined && {
    short_description: t.shortDescription,
  }),
  ...(t.description !== undefined && { description: t.description }),
  ...(t.sortOrder !== undefined && { sort_order: t.sortOrder }),
});

// ===== Attach Cover Asset (الغلاف الرئيسي للنموذج) =====
const attachCover = async (
  t: UnitTemplateRecord
): Promise<UnitTemplateRecord> => {
  const { getAssetsByProjectId } = await import("./assetsSupabase");
  const assets = await getAssetsByProjectId(t.projectId, "unit_template_cover");
  const mine = assets.find((a) => a.unitTemplateId === t.id);
  if (mine) {
    return {
      ...t,
      coverImageUrl: mine.publicUrl,
      coverStoragePath: mine.storagePath,
    };
  }
  return t;
};

// ===== Query Functions =====
export const getTemplatesByProjectId = async (
  projectId: string | number,
  opts?: { loadCover?: boolean }
): Promise<UnitTemplateRecord[]> => {
  const supabase = createAdminClient();
  const { data, error } = await (supabase.from(TABLE) as any)
    .select("*")
    .eq("project_id", Number(projectId))
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw new Error(error.message);
  const rows: DbRow[] = data ?? [];
  let out = rows.map((r) => rowToTemplate(r, opts));
  if (opts?.loadCover ?? true) {
    out = await Promise.all(out.map(attachCover));
  }
  return out;
};

export const getTemplateById = async (
  id: string | number,
  opts?: { loadCover?: boolean }
): Promise<UnitTemplateRecord | null> => {
  const supabase = createAdminClient();
  const { data, error } = await (supabase.from(TABLE) as any)
    .select("*")
    .eq("id", Number(id))
    .single();
  if (error || !data) return null;
  let t = rowToTemplate(data, opts);
  if (opts?.loadCover ?? true) t = await attachCover(t);
  return t;
};

export const getTemplateStatsByProjectId = async (
  projectId: string | number
): Promise<UnitTemplateStats[]> => {
  const supabase = createAdminClient();
  const { data, error } = await (supabase.from(STATS_VIEW) as any)
    .select("*")
    .eq("project_id", Number(projectId));
  if (error) throw new Error(error.message);
  return (data ?? []).map((r: DbRow) => ({
    templateId: String(r.template_id),
    projectId: String(r.project_id),
    title: r.title ?? "",
    code: r.code ?? "",
    unitType: r.unit_type as any,
    totalUnits: Number(r.total_units ?? 0),
    availableUnits: Number(r.available_units ?? 0),
    reservedUnits: Number(r.reserved_units ?? 0),
    soldUnits: Number(r.sold_units ?? 0),
    deliveredUnits: Number(r.delivered_units ?? 0),
    rentedUnits: Number(r.rented_units ?? 0),
  }));
};

// ===== Mutations =====
export const createTemplate = async (
  tpl: Partial<UnitTemplateRecord> & { projectId: string | number }
): Promise<UnitTemplateRecord> => {
  const supabase = createAdminClient();
  const row = templateToRow(tpl);
  const { data, error } = await (supabase.from(TABLE) as any)
    .insert(row)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Insert failed");

  let created = rowToTemplate(data);

  // إذا جاء مع الغلاف (من عمليات الرفع) → نقوم بحفظ الأصل:
  if (tpl.coverStoragePath && tpl.coverImageUrl) {
    const assetPayload: AssetInsert = {
      projectId: String(tpl.projectId),
      unitTemplateId: String(data.id),
      assetType: "unit_template_cover",
      storagePath: tpl.coverStoragePath,
      publicUrl: tpl.coverImageUrl,
      isPrimary: true,
      sortOrder: 0,
      title: "غلاف النموذج",
      mimeType: (tpl as any).coverMimeType,
      fileSizeBytes: (tpl as any).coverFileSizeBytes,
    };
    await upsertAssetByType(assetPayload, "unit_template_cover");
    created = await attachCover(created);
  }

  return created;
};

export const updateTemplateById = async (
  id: string | number,
  patch: Partial<UnitTemplateRecord>
): Promise<UnitTemplateRecord | null> => {
  const supabase = createAdminClient();
  const row = templateToRow(patch);
  const { data, error } = await (supabase.from(TABLE) as any)
    .update(row)
    .eq("id", Number(id))
    .select("*")
    .single();
  if (error || !data) return null;
  let updated = rowToTemplate(data);

  if (patch.coverStoragePath && patch.coverImageUrl) {
    const tpl = await getTemplateById(id, { loadCover: false });
    if (tpl) {
      const assetPayload: AssetInsert = {
        projectId: String(tpl.projectId),
        unitTemplateId: String(id),
        assetType: "unit_template_cover",
        storagePath: patch.coverStoragePath,
        publicUrl: patch.coverImageUrl,
        isPrimary: true,
        sortOrder: 0,
        title: "غلاف النموذج",
        mimeType: (patch as any).coverMimeType,
        fileSizeBytes: (patch as any).coverFileSizeBytes,
      };
      await upsertAssetByType(assetPayload, "unit_template_cover");
    }
    updated = await attachCover(updated);
  }
  return updated;
};

export const deleteTemplateById = async (
  id: string | number
): Promise<boolean> => {
  const tpl = await getTemplateById(id, { loadCover: false });
  if (!tpl) return false;
  // نقوم بحذف كل أصول النموذج من الحاوية أولاً
  const { getAssetsByProjectId, deleteAssetById } = await import(
    "./assetsSupabase"
  );
  const assets = await getAssetsByProjectId(tpl.projectId);
  const templateAssets = assets.filter((a) => a.unitTemplateId === String(id));
  for (const a of templateAssets) {
    try {
      await deleteAssetById(a.id, { removeFromStorage: true });
    } catch {
      /* ignore */
    }
  }
  const supabase = createAdminClient();
  const { error } = await (supabase.from(TABLE) as any)
    .delete()
    .eq("id", Number(id));
  return !error;
};
