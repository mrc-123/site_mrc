/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import type {
  ProjectUnitRecord,
  ProjectUnitStatus,
  ProjectUnitStats,
  ProjectRecord,
  UnitTemplateRecord,
} from "@/lib/types/project";
import { getTemplatesByProjectId } from "./unitTemplatesSupabase";

// ===== Constants =====
const TABLE = "project_units";
const VIEW = "v_project_units_with_template";
const STATS_VIEW = "v_project_unit_stats";

// ===== DB Row Type =====
type DbRow = Record<string, any>;

// ===== Row → Record Mapper =====
const rowToUnit = (row: DbRow): ProjectUnitRecord => ({
  id: String(row.id),
  projectId: String(row.project_id),
  templateId: String(row.template_id),
  unitNumber: row.unit_number ?? "",
  buildingName: row.building_name ?? undefined,
  floorNumber: Number(row.floor_number ?? 0),
  unitSequenceInFloor: row.unit_sequence_in_floor !== null && row.unit_sequence_in_floor !== undefined
    ? Number(row.unit_sequence_in_floor)
    : undefined,
  status: (row.status as ProjectUnitStatus) ?? "available",
  listingPrice: row.listing_price !== null && row.listing_price !== undefined
    ? Number(row.listing_price)
    : undefined,
  currency: row.currency ?? "SAR",
  customerName: row.customer_name ?? undefined,
  customerPhone: row.customer_phone ?? undefined,
  customerEmail: row.customer_email ?? undefined,
  reservationDate: row.reservation_date
    ? new Date(row.reservation_date).toISOString().slice(0, 10)
    : undefined,
  saleDate: row.sale_date
    ? new Date(row.sale_date).toISOString().slice(0, 10)
    : undefined,
  expectedDeliveryDate: row.expected_delivery_date
    ? new Date(row.expected_delivery_date).toISOString().slice(0, 10)
    : undefined,
  actualDeliveryDate: row.actual_delivery_date
    ? new Date(row.actual_delivery_date).toISOString().slice(0, 10)
    : undefined,
  notes: row.notes ?? undefined,
  isFeatured: !!row.is_featured,
  sortOrder: Number(row.sort_order ?? 0),
  createdAt: row.created_at ? new Date(row.created_at).getTime() : undefined,
  updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : undefined,
  templateTitle: row.template_title ?? undefined,
  templateCode: row.template_code ?? undefined,
  unitType: row.unit_type ?? undefined,
  bedroomsCount: row.bedrooms_count !== undefined ? Number(row.bedrooms_count) : undefined,
  bathroomsCount: row.bathrooms_count !== undefined ? Number(row.bathrooms_count) : undefined,
  builtUpAreaSqm: row.built_up_area_sqm !== undefined && row.built_up_area_sqm !== null
    ? Number(row.built_up_area_sqm)
    : undefined,
  netAreaSqm: row.net_area_sqm !== undefined && row.net_area_sqm !== null
    ? Number(row.net_area_sqm)
    : undefined,
  finalPrice: row.final_price !== null && row.final_price !== undefined
    ? Number(row.final_price)
    : undefined,
  pricePerSqm: row.price_per_sqm !== null && row.price_per_sqm !== undefined
    ? Number(row.price_per_sqm)
    : undefined,
  templateStatus: row.template_status ?? undefined,
  code: row.code ? String(row.code) : undefined,
  unitPrice: row.unit_price !== null && row.unit_price !== undefined
    ? Number(row.unit_price)
    : (row.listing_price !== null && row.listing_price !== undefined
      ? Number(row.listing_price)
      : undefined),
});

// ===== Record → DB Row =====
const unitToRow = (u: Partial<ProjectUnitRecord>): Record<string, any> => {
  const result: Record<string, any> = {};
  if (u.projectId !== undefined) result.project_id = Number(u.projectId);

  if (u.templateId !== undefined && u.templateId !== null) {
    const raw = String(u.templateId).trim();
    if (/^\d+$/.test(raw)) {
      result.template_id = Number(raw);
    } else {
      result.template_id = null;
    }
  } else if ("templateId" in u) {
    result.template_id = null;
  }

  if (u.unitNumber !== undefined) result.unit_number = u.unitNumber;
  if (u.buildingName !== undefined)
    result.building_name = u.buildingName ?? null;
  if (u.floorNumber !== undefined) result.floor_number = u.floorNumber;
  if (u.unitSequenceInFloor !== undefined)
    result.unit_sequence_in_floor = u.unitSequenceInFloor ?? null;
  if (u.status !== undefined) result.status = u.status;
  if (u.listingPrice !== undefined)
    result.listing_price =
      u.listingPrice === null || u.listingPrice === undefined
        ? null
        : Number(u.listingPrice);
  if (u.currency !== undefined) result.currency = u.currency;
  if (u.customerName !== undefined)
    result.customer_name = u.customerName ?? null;
  if (u.customerPhone !== undefined)
    result.customer_phone = u.customerPhone ?? null;
  if (u.customerEmail !== undefined)
    result.customer_email = u.customerEmail ?? null;
  if (u.reservationDate !== undefined)
    result.reservation_date = u.reservationDate ?? null;
  if (u.saleDate !== undefined) result.sale_date = u.saleDate ?? null;
  if (u.expectedDeliveryDate !== undefined)
    result.expected_delivery_date = u.expectedDeliveryDate ?? null;
  if (u.actualDeliveryDate !== undefined)
    result.actual_delivery_date = u.actualDeliveryDate ?? null;
  if (u.notes !== undefined) result.notes = u.notes ?? null;
  if (u.isFeatured !== undefined) result.is_featured = !!u.isFeatured;
  if (u.sortOrder !== undefined)
    result.sort_order = Number(u.sortOrder) ?? 0;
  return result;
};

// ===== Query Functions =====

function mergeUnitsWithTemplates(
  rawRows: Record<string, any>[],
  templates: UnitTemplateRecord[]
): ProjectUnitRecord[] {
  const tplById = new Map<number, UnitTemplateRecord>();
  templates.forEach((t) => {
    if (t.id) tplById.set(Number(t.id), t);
  });

  return rawRows.map((row) => {
    const base = rowToUnit(row);
    const tplId = row.template_id ? Number(row.template_id) : null;
    if (!tplId) return base;

    const tpl = tplById.get(tplId);
    if (!tpl) return base;

    const finalPriceRaw =
      base.listingPrice !== null && base.listingPrice !== undefined
        ? base.listingPrice
        : tpl.basePrice;
    const finalPrice =
      finalPriceRaw !== null && finalPriceRaw !== undefined
        ? Number(finalPriceRaw)
        : undefined;
    const area =
      tpl.builtUpAreaSqm || tpl.netAreaSqm || base.builtUpAreaSqm || 0;

    return {
      ...base,
      templateId: String(tplId),
      templateTitle: tpl.title,
      templateCode: tpl.code,
      unitType: tpl.unitType,
      bedroomsCount: tpl.bedroomsCount,
      bathroomsCount: tpl.bathroomsCount,
      builtUpAreaSqm: tpl.builtUpAreaSqm || base.builtUpAreaSqm,
      netAreaSqm: tpl.netAreaSqm || base.netAreaSqm,
      finalPrice,
      pricePerSqm:
        finalPrice && area > 0 ? Math.round(Number(finalPrice) / area) : undefined,
    } as ProjectUnitRecord;
  });
}

export const getUnitsByProjectId = async (
  projectId: string | number,
  opts?: {
    status?: ProjectUnitStatus;
    building?: string;
    floor?: number;
    templateId?: string | number;
  }
): Promise<ProjectUnitRecord[]> => {
  const supabase = createAdminClient();
  const projectIdNum = Number(projectId);

  try {
    let q = (supabase.from(VIEW) as any)
      .select("*")
      .eq("project_id", projectIdNum);

    if (opts?.status) q = q.eq("status", opts.status);
    if (opts?.building) q = q.ilike("building_name", opts.building);
    if (opts?.floor !== undefined) q = q.eq("floor_number", opts.floor);
    if (opts?.templateId !== undefined)
      q = q.eq("template_id", Number(opts.templateId));

    q = q
      .order("floor_number", { ascending: true })
      .order("unit_sequence_in_floor", {
        ascending: true,
        nullsFirst: false,
      })
      .order("unit_number", { ascending: true });

    const { data, error } = await q;
    if (!error && Array.isArray(data)) {
      return (data ?? []).map(rowToUnit);
    }
  } catch {
    /* fallback below */
  }

  const sb2 = createAdminClient();
  let q2 = (sb2.from(TABLE) as any)
    .select("*")
    .eq("project_id", projectIdNum);

  if (opts?.status) q2 = q2.eq("status", opts.status);
  if (opts?.building) q2 = q2.ilike("building_name", opts.building);
  if (opts?.floor !== undefined) q2 = q2.eq("floor_number", opts.floor);
  if (opts?.templateId !== undefined)
    q2 = q2.eq("template_id", Number(opts.templateId));

  q2 = q2
    .order("floor_number", { ascending: true })
    .order("unit_sequence_in_floor", { ascending: true, nullsFirst: false })
    .order("unit_number", { ascending: true });

  const { data: rawUnits, error: err2 } = await q2;
  if (err2) throw new Error(err2.message);
  const rows = (rawUnits ?? []) as Record<string, any>[];

  const templates = await getTemplatesByProjectId(projectIdNum);

  return mergeUnitsWithTemplates(rows, templates);
};

export const getUnitById = async (
  id: string | number
): Promise<ProjectUnitRecord | null> => {
  const supabase = createAdminClient();
  const idNum = Number(id);

  try {
    const { data, error } = await (supabase.from(VIEW) as any)
      .select("*")
      .eq("id", idNum)
      .single();
    if (!error && data) return rowToUnit(data);
  } catch {
    /* fallback */
  }

  const sb2 = createAdminClient();
  const { data: row, error: err2 } = await (sb2.from(TABLE) as any)
    .select("*")
    .eq("id", idNum)
    .single();
  if (err2 || !row) return null;

  const tplId = row.template_id ? Number(row.template_id) : null;
  const templates: UnitTemplateRecord[] = tplId
    ? ((await getTemplatesByProjectId(Number(row.project_id))) ?? []).filter(
        (t) => Number(t.id) === tplId
      )
    : [];
  const merged = mergeUnitsWithTemplates([row], templates);
  return merged[0] ?? rowToUnit(row);
};

export const getProjectUnitStats = async (
  projectId: string | number
): Promise<ProjectUnitStats | null> => {
  const supabase = createAdminClient();
  const { data, error } = await (supabase.from(STATS_VIEW) as any)
    .select("*")
    .eq("project_id", Number(projectId))
    .maybeSingle();
  if (error) return null;
  if (!data) return null;
  return {
    projectId: String(data.project_id),
    totalUnits: Number(data.total_units ?? 0),
    availableUnits: Number(data.available_units ?? 0),
    reservedUnits: Number(data.reserved_units ?? 0),
    soldUnits: Number(data.sold_units ?? 0),
    underConstructionUnits: Number(data.under_construction_units ?? 0),
    deliveredUnits: Number(data.delivered_units ?? 0),
    rentedUnits: Number(data.rented_units ?? 0),
    offMarketUnits: Number(data.off_market_units ?? 0),
    cancelledUnits: Number(data.cancelled_units ?? 0),
    totalInventoryValue:
      data.total_inventory_value !== null && data.total_inventory_value !== undefined
        ? Number(data.total_inventory_value)
        : undefined,
    averageUnitPrice:
      data.average_unit_price !== null && data.average_unit_price !== undefined
        ? Number(data.average_unit_price)
        : undefined,
    minimumUnitPrice:
      data.minimum_unit_price !== null && data.minimum_unit_price !== undefined
        ? Number(data.minimum_unit_price)
        : undefined,
    maximumUnitPrice:
      data.maximum_unit_price !== null && data.maximum_unit_price !== undefined
        ? Number(data.maximum_unit_price)
        : undefined,
  };
};

// ===== Mutations =====
export const createUnit = async (
  unit: Partial<ProjectUnitRecord> & {
    projectId: string | number;
    templateId: string | number;
    unitNumber: string;
  }
): Promise<ProjectUnitRecord> => {
  const supabase = createAdminClient();
  const row = unitToRow(unit);
  const { data, error } = await (supabase.from(TABLE) as any)
    .insert(row)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Insert failed");
  const created = await getUnitById(data.id);
  if (!created) throw new Error("Unit not found after insert");
  return created;
};

export const createManyUnits = async (
  rows: Array<{
    projectId: string | number;
    templateId: string | number | null;
    unitNumber: string;
    buildingName?: string;
    floorNumber?: number;
    unitSequenceInFloor?: number;
    listingPrice?: number;
    status?: ProjectUnitStatus;
    sortOrder?: number;
  }>
): Promise<ProjectUnitRecord[]> => {
  if (!rows.length) return [];
  const supabase = createAdminClient();
  const payload = rows.map((r) =>
    unitToRow({
      projectId: String(r.projectId),
      templateId: String(r.templateId),
      unitNumber: r.unitNumber,
      buildingName: r.buildingName,
      floorNumber: r.floorNumber,
      unitSequenceInFloor: r.unitSequenceInFloor,
      listingPrice: r.listingPrice,
      status: r.status ?? "available",
      sortOrder: r.sortOrder,
    })
  );
  const { data, error } = await (supabase.from(TABLE) as any)
    .insert(payload)
    .select("id");
  if (error || !data) throw new Error(error?.message ?? "Bulk insert failed");
  const projectId = rows[0].projectId;
  const all = await getUnitsByProjectId(projectId);
  const ids = new Set((data as any[]).map((r) => String(r.id)));
  return all.filter((u) => ids.has(u.id));
};

export const updateUnitById = async (
  id: string | number,
  patch: Partial<ProjectUnitRecord>
): Promise<ProjectUnitRecord | null> => {
  const supabase = createAdminClient();
  const row = unitToRow(patch);
  const { error } = await (supabase.from(TABLE) as any)
    .update(row)
    .eq("id", Number(id));
  if (error) return null;
  return getUnitById(id);
};

export const deleteUnitById = async (id: string | number): Promise<boolean> => {
  const { getAssetsByProjectId, deleteAssetById } = await import(
    "./assetsSupabase"
  );
  const unit = await getUnitById(id);
  if (unit) {
    const assets = await getAssetsByProjectId(unit.projectId);
    const mine = assets.filter((a) => a.projectUnitId === String(id));
    for (const a of mine) {
      try {
        await deleteAssetById(a.id, { removeFromStorage: true });
      } catch {
        /* ignore */
      }
    }
  }
  const supabase = createAdminClient();
  const { error } = await (supabase.from(TABLE) as any)
    .delete()
    .eq("id", Number(id));
  return !error;
};

// ============================================================
// Bulk Generator
// ============================================================
export interface BulkGenerateOptions {
  projectId: string | number;
  templateId: string | number;
  prefix?: string;
  buildingName?: string;
  startFloor: number;
  endFloor: number;
  unitsPerFloor: number;
  defaultStatus?: ProjectUnitStatus;
  defaultPrice?: number;
  unitStartIndex?: number;
  includeFloorInNumber?: boolean;
}

export const bulkGenerateUnits = async (
  opts: BulkGenerateOptions
): Promise<{
  created: number;
  duplicates: string[];
  sample: string[];
}> => {
  const {
    projectId,
    templateId,
    prefix = "",
    buildingName,
    startFloor,
    endFloor,
    unitsPerFloor,
    defaultStatus = "available",
    defaultPrice,
    unitStartIndex = 1,
    includeFloorInNumber = true,
  } = opts;

  if (startFloor > endFloor || unitsPerFloor < 1) {
    throw new Error("خطأ فـي خيارات التوليد: تأكد من نطاق الطوابق وعدد الوحدات.");
  }

  const rows: Parameters<typeof createManyUnits>[0] = [];
  const duplicates: string[] = [];
  const sample: string[] = [];

  const existing = await getUnitsByProjectId(projectId);
  const existingNumbers = new Set(existing.map((u) => u.unitNumber));

  for (let f = startFloor; f <= endFloor; f++) {
    for (let i = 0; i < unitsPerFloor; i++) {
      const seqInFloor = unitStartIndex + i;
      let unitNumber: string;
      if (includeFloorInNumber) {
        const unitStr = String(seqInFloor).padStart(2, "0");
        unitNumber = `${prefix}${f}${unitStr}`;
      } else {
        const position =
          (f - startFloor) * unitsPerFloor + (seqInFloor - unitStartIndex + 1);
        const posStr = String(position).padStart(3, "0");
        unitNumber = `${prefix}${posStr}`;
      }
      if (existingNumbers.has(unitNumber)) {
        duplicates.push(unitNumber);
        continue;
      }
      existingNumbers.add(unitNumber);
      if (sample.length < 6) sample.push(unitNumber);
      rows.push({
        projectId,
        templateId,
        unitNumber,
        buildingName: buildingName || undefined,
        floorNumber: f,
        unitSequenceInFloor: seqInFloor,
        status: defaultStatus,
        listingPrice: defaultPrice,
        sortOrder: f * 1000 + seqInFloor,
      });
    }
  }

  if (!rows.length) {
    return { created: 0, duplicates, sample };
  }
  const created = await createManyUnits(rows);
  return {
    created: created.length,
    duplicates,
    sample,
  };
};

// ===== Init Units From Project =====
export interface InitUnitsFromProjectOptions {
  projectId: string | number;
  buildingName?: string;
  prefix?: string;
  defaultStatus?: ProjectUnitStatus;
  project: ProjectRecord;
  unitsPerFloorOverride?: number;
  floorsCountOverride?: number;
}

export const initUnitsFromProject = async (
  opts: InitUnitsFromProjectOptions
): Promise<{
  created: number;
  duplicates: string[];
  sample: string[];
  totalExpected: number;
}> => {
  const {
    projectId,
    buildingName,
    prefix = "",
    defaultStatus = "available",
    project,
    unitsPerFloorOverride,
    floorsCountOverride,
  } = opts;

  const floorsCount =
    typeof floorsCountOverride === "number" && !isNaN(floorsCountOverride)
      ? Math.max(1, floorsCountOverride)
      : Math.max(1, project.floorsCount ?? 1);
  const unitsPerFloor =
    typeof unitsPerFloorOverride === "number" && !isNaN(unitsPerFloorOverride)
      ? Math.max(0, unitsPerFloorOverride)
      : Math.max(0, project.unitsPerFloor ?? 0);
  const hasRoof = project.hasRoofFloor === true;
  const roofUnits = project.roofUnits ?? 0;

  const unitsFromFloors = floorsCount * unitsPerFloor;
  const unitsFromRoof = hasRoof ? Math.max(0, roofUnits) : 0;
  const totalExpectedBeforeDedup = unitsFromFloors + unitsFromRoof;
  if (totalExpectedBeforeDedup <= 0) {
    const projectVals = `(عدد الأدوار: ${project.floorsCount ?? 0} × وحدات الدور: ${project.unitsPerFloor ?? 0}) + وحدات الرووف: ${hasRoof ? roofUnits : 0}`;
    throw new Error(
      `لم يتم إنشاء أي وحدة! ❌ السبب: حساب بيانات المشروع أعطى مجموع صفر.\n` +
      `معادلة الحساب: ${projectVals} = 0.\n` +
      `الحل: إما (1) اذهب لصفحة المشروع واملأ حقول «عدد الأدوار» و«وحدات فـي كل دور» بقـيم أكبر من صفر، ` +
      `أو (2) استخدم حقول «تجاوز عدد الأدوار» و«تجاوز الوحدات فـي الدور» فـي هذا النموذج لملء القـيم اليدوية.`
    );
  }

  const sb = createAdminClient();
  const existingResp = await (sb.from(TABLE) as any)
    .select("unit_number")
    .eq("project_id", Number(projectId));
  if (existingResp.error) throw new Error(existingResp.error.message);
  const existingNumbers = new Set<string>(
    ((existingResp.data as any[]) ?? []).map((r) => String(r?.unit_number ?? ""))
  );

  const duplicates: string[] = [];
  const sample: string[] = [];
  const rows: Parameters<typeof createManyUnits>[0] = [];
  let globalCounter = 1;

  for (let floorIdx = 0; floorIdx < floorsCount; floorIdx++) {
    for (let seq = 1; seq <= unitsPerFloor; seq++) {
      const unitNumber = `${prefix}${globalCounter}`;
      globalCounter++;
      if (existingNumbers.has(unitNumber)) {
        duplicates.push(unitNumber);
        continue;
      }
      existingNumbers.add(unitNumber);
      if (sample.length < 6) sample.push(unitNumber);
      rows.push({
        projectId,
        templateId: null,
        unitNumber,
        buildingName: buildingName || undefined,
        floorNumber: floorIdx,
        unitSequenceInFloor: seq,
        status: defaultStatus,
        listingPrice: undefined,
        sortOrder: floorIdx * 10_000 + seq,
      });
    }
  }

  if (hasRoof && roofUnits > 0) {
    const roofFloorNumber = floorsCount;
    for (let seq = 1; seq <= roofUnits; seq++) {
      const unitNumber = `${prefix}${globalCounter}`;
      globalCounter++;
      if (existingNumbers.has(unitNumber)) {
        duplicates.push(unitNumber);
        continue;
      }
      existingNumbers.add(unitNumber);
      if (sample.length < 6) sample.push(unitNumber);
      rows.push({
        projectId,
        templateId: null,
        unitNumber,
        buildingName: buildingName || undefined,
        floorNumber: roofFloorNumber,
        unitSequenceInFloor: seq,
        status: defaultStatus,
        listingPrice: undefined,
        sortOrder: roofFloorNumber * 10_000 + seq,
      });
    }
  }

  const totalExpected = rows.length + duplicates.length;
  if (!rows.length) {
    return { created: 0, duplicates, sample, totalExpected };
  }
  const created = await createManyUnits(rows);
  return {
    created: created.length,
    duplicates,
    sample,
    totalExpected,
  };
};

// ===== Bulk Link Units =====
export interface BulkLinkOptions {
  unitIds: Array<string | number>;
  templateId: string | number;
  projectId?: string | number;
}

export const bulkLinkUnitsToTemplate = async (
  opts: BulkLinkOptions
): Promise<{ updated: number }> => {
  if (!opts.unitIds.length) return { updated: 0 };
  if (!opts.templateId) throw new Error("الرجاء اختيار النموذج أولاً.");

  const sb = createAdminClient();
  const ids = opts.unitIds.map((x) =>
    typeof x === "string" && /^\d+$/.test(x) ? Number(x) : x
  );
  const tplId =
    typeof opts.templateId === "string" && /^\d+$/.test(opts.templateId)
      ? Number(opts.templateId)
      : opts.templateId;

  const tplResp = await (sb.from("unit_templates") as any)
    .select("id, project_id")
    .eq("id", tplId)
    .limit(1)
    .maybeSingle();
  if (tplResp.error) {
    throw new Error(
      "تعذر التحقق من النموذج قبل الربط: " + tplResp.error.message
    );
  }
  const tplData = tplResp.data as { id: number; project_id: number | string } | null;
  if (!tplData) {
    throw new Error(
      "النموذج المختار غير موجود فـي قاعدة البيانات. جرّب تحديث الصفحة."
    );
  }
  const templateProjectId = Number(tplData.project_id);
  if (opts.projectId !== undefined && opts.projectId !== null) {
    const expectedProjectId =
      typeof opts.projectId === "string" && /^\d+$/.test(opts.projectId)
        ? Number(opts.projectId)
        : opts.projectId;
    if (templateProjectId !== Number(expectedProjectId)) {
      throw new Error(
        "النموذج المختار ينتمي إلى مشروع آخر! لا يمكن ربطه بالوحدات فـي هذا المشروع."
      );
    }
  }

  const { error, count } = await (sb.from(TABLE) as any)
    .update({ template_id: tplId })
    .in("id", ids);
  if (error) {
    if (
      /fk_project_unit_template_same_project/i.test(error.message) ||
      /foreign key constraint/i.test(error.message)
    ) {
      throw new Error(
        "تعذر الربط بسبب قـيود قاعدة البيانات: تأكد من أن النموذج المختار ينتمي لنفس المشروع وأن رقم النموذج صحيح."
      );
    }
    throw new Error(error.message);
  }

  return { updated: count ?? opts.unitIds.length };
};

// ===== Bulk Unlink Units =====
export const bulkUnlinkUnits = async (
  unitIds: Array<string | number>
): Promise<{ updated: number }> => {
  if (!unitIds.length) return { updated: 0 };
  const sb = createAdminClient();
  const ids = unitIds.map((x) =>
    typeof x === "string" && /^\d+$/.test(x) ? Number(x) : x
  );
  const { error, count } = await (sb.from(TABLE) as any)
    .update({ template_id: null })
    .in("id", ids);
  if (error) throw new Error(error.message);
  return { updated: count ?? unitIds.length };
};

// ===== Bulk Update Unit Statuses =====
export interface BulkStatusOptions {
  unitIds: Array<string | number>;
  newStatus: ProjectUnitStatus;
}

export const bulkUpdateUnitsStatus = async (
  opts: BulkStatusOptions
): Promise<{ updated: number }> => {
  if (!opts.unitIds.length) return { updated: 0 };
  if (!opts.newStatus) throw new Error("الرجاء اختيار الحالة الجديدة أولاً.");

  const allowed = new Set([
    "available",
    "reserved",
    "sold",
    "under_construction",
    "delivered",
    "rented",
    "off_market",
    "cancelled",
  ]);
  if (!allowed.has(opts.newStatus)) {
    throw new Error(`الحالة "${opts.newStatus}" غير مدعومة.`);
  }

  const sb = createAdminClient();
  const ids = opts.unitIds.map((x) =>
    typeof x === "string" && /^\d+$/.test(x) ? Number(x) : x
  );

  const payload: Record<string, any> = { status: opts.newStatus };
  const today = new Date().toISOString().slice(0, 10);
  if (opts.newStatus === "reserved") {
    payload.reservation_date = today;
  }
  if (opts.newStatus === "sold") {
    payload.sale_date = today;
  }
  if (opts.newStatus === "delivered") {
    payload.actual_delivery_date = today;
  }

  const { error, count } = await (sb.from(TABLE) as any)
    .update(payload)
    .in("id", ids);
  if (error) throw new Error(error.message);
  return { updated: count ?? opts.unitIds.length };
};
