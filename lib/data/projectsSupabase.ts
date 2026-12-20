/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  ProjectRecord,
  ProjectStatus,
  ProjectOrientation,
} from "@/lib/types/project";
import { calcTotalUnits } from "@/lib/types/project";
import { isBuildingModelConfig } from "@/lib/types/building-model";
import {
  getPrimaryCoverByProjectId,
  upsertProjectCover,
} from "@/lib/data/assetsSupabase";

type DbRow = {
  id: number | string;
  project_number: string;
  title: string;
  location_text: string;
  city?: string | null;
  location_url?: string | null;
  latitude?: string | number | null;
  longitude?: string | number | null;
  orientation?: string | null;
  floors_count: number;
  units_per_floor: number;
  has_roof_floor: boolean;
  roof_units: number;
  building_model?: unknown;
  total_units: number;
  status: string;
  created_at?: string | number | null;
  updated_at?: string | number | null;
};

const toNumberOrUndef = (v: unknown): number | undefined => {
  if (v === null || v === undefined || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

const toTsDateOrUndef = (v: unknown): number | undefined => {
  if (!v) return undefined;
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    const t = Date.parse(v);
    return Number.isFinite(t) ? t : undefined;
  }
  return undefined;
};

const PUBLIC_BUCKET = "masakendata";
const getSupabasePublicBase = (): string | null => {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  if (!url) return null;
  return url.replace(/\/+$/, "");
};

export const coverPathToPublicUrl = (
  coverPath?: string | null
): string | undefined => {
  if (!coverPath) return undefined;
  const base = getSupabasePublicBase();
  if (!base) return undefined;
  return `${base}/storage/v1/object/public/${PUBLIC_BUCKET}/${coverPath.replace(
    /^\/+/,
    ""
  )}`;
};

export const rowToProject = async (
  row: DbRow,
  opts: { loadCover?: boolean } = { loadCover: true }
): Promise<ProjectRecord> => {
  const extractedCity = (() => {
    if (row.city && String(row.city).trim() !== "") return String(row.city).trim();
    const loc = String(row.location_text || "").trim();
    if (!loc) return "جدة";
    const parts = loc.split(/[،,،\-]/).map((p) => p.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
    return "جدة";
  })();

  const base: ProjectRecord = {
    id: String(row.id),
    projectNumber: row.project_number,
    title: row.title,
    city: extractedCity,
    locationText: row.location_text,
    locationUrl: row.location_url ?? undefined,
    latitude: toNumberOrUndef(row.latitude),
    longitude: toNumberOrUndef(row.longitude),
    orientation: (row.orientation as ProjectOrientation) ?? undefined,
    floorsCount: Number(row.floors_count) || 0,
    unitsPerFloor: Number(row.units_per_floor) || 0,
    hasRoofFloor: Boolean(row.has_roof_floor),
    roofUnits: Number(row.roof_units) || 0,
    buildingModel: isBuildingModelConfig(row.building_model) ? row.building_model : undefined,
    totalUnits: Number(row.total_units) || 0,
    status: (row.status as ProjectStatus) || "قريباً",
    createdAt: toTsDateOrUndef(row.created_at),
    updatedAt: toTsDateOrUndef(row.updated_at),
  };

  if (opts.loadCover) {
    try {
      const cover = await getPrimaryCoverByProjectId(row.id);
      if (cover) {
        base.coverImageUrl = cover.publicUrl;
        base.coverStoragePath = cover.storagePath;
      }
    } catch {
      /* ignore cover loading errors */
    }
  }

  return base;
};

type ProjectInsert = Omit<ProjectRecord, "id" | "createdAt" | "updatedAt">;
type ProjectPatch = Partial<
  Omit<ProjectRecord, "id" | "createdAt">
>;

const payloadToDb = (
  p: ProjectInsert | ProjectPatch
): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  if ("projectNumber" in p) out.project_number = p.projectNumber;
  if ("title" in p) out.title = p.title;
  if ("city" in p) out.city = p.city ?? null;
  if ("locationText" in p) out.location_text = p.locationText;
  if ("locationUrl" in p) out.location_url = p.locationUrl ?? null;
  if ("latitude" in p) out.latitude = p.latitude ?? null;
  if ("longitude" in p) out.longitude = p.longitude ?? null;
  if ("orientation" in p) out.orientation = p.orientation ?? null;
  if ("floorsCount" in p) out.floors_count = p.floorsCount ?? 0;
  if ("unitsPerFloor" in p) out.units_per_floor = p.unitsPerFloor ?? 0;
  if ("hasRoofFloor" in p) out.has_roof_floor = p.hasRoofFloor ?? false;
  if ("roofUnits" in p) out.roof_units = p.roofUnits ?? 0;
  if (p.buildingModel !== undefined) out.building_model = p.buildingModel;
  if ("status" in p) out.status = p.status;
  return out;
};

export const getAllProjects = async (limit?: number): Promise<ProjectRecord[]> => {
  const supabase = createAdminClient();
  const table = supabase.from("projects") as any;
  const query = table
    .select("*")
    .order("created_at", { ascending: false });
  if (limit !== undefined) query.limit(limit);
  const { data, error } = await query;

  if (error) throw new Error(`Supabase getAllProjects: ${error.message}`);
  const rows = (data as DbRow[]) || [];
  return Promise.all(rows.map((row) => rowToProject(row)));
};

export const getProjectById = async (
  id: string | number
): Promise<ProjectRecord | null> => {
  const supabase = createAdminClient();
  const table = supabase.from("projects") as any;
  const { data, error } = await table
    .select("*")
    .eq("id", id)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(`Supabase getProjectById: ${error.message}`);
  return data ? rowToProject(data as DbRow) : null;
};

type ProjectInsertWithCover = ProjectInsert & {
  coverStoragePath?: string;
  coverImageUrl?: string;
  coverMimeType?: string;
  coverFileSizeBytes?: number;
};

export const createProject = async (
  dataIn: ProjectInsertWithCover
): Promise<ProjectRecord> => {
  const payload = payloadToDb(dataIn);
  if (
    typeof payload.floors_count === "number" &&
    typeof payload.units_per_floor === "number" &&
    typeof payload.has_roof_floor === "boolean" &&
    typeof payload.roof_units === "number"
  ) {
    payload.total_units = calcTotalUnits(
      payload.floors_count,
      payload.units_per_floor,
      payload.has_roof_floor,
      payload.roof_units
    );
  }

  const supabase = createAdminClient();
  const table = supabase.from("projects") as any;
  const { data, error } = await table
    .insert(payload)
    .select()
    .limit(1)
    .single();

  if (error) throw new Error(`Supabase createProject: ${error.message}`);
  const savedRow = data as DbRow;

  if (dataIn.coverStoragePath || dataIn.coverImageUrl) {
    try {
      let finalStoragePath = dataIn.coverStoragePath || "";
      let finalPublicUrl =
        dataIn.coverImageUrl ||
        coverPathToPublicUrl(dataIn.coverStoragePath) ||
        "";

      // إذا كانت الصورة فـي مجلد مؤقت (تم رفعها قبل تحديد الـ ID)، ننقلها للمجلد النهائي
      if (finalStoragePath.startsWith("projects/temp_")) {
        const fileName = finalStoragePath.split("/").pop();
        if (fileName) {
          const targetPath = `projects/${savedRow.id}/${fileName}`;
          const bucket = supabase.storage.from(PUBLIC_BUCKET) as any;
          const { error: copyErr } = await bucket.copy(finalStoragePath, targetPath);
          if (!copyErr) {
            try { await bucket.remove([finalStoragePath]); } catch { /* ignore */ }
            finalStoragePath = targetPath;
            finalPublicUrl = coverPathToPublicUrl(targetPath) || finalPublicUrl;
          }
        }
      }

      await upsertProjectCover({
        projectId: savedRow.id,
        storagePath: finalStoragePath,
        publicUrl: finalPublicUrl,
        title: `${dataIn.title || savedRow.title} — صورة الغلاف`,
        mimeType: dataIn.coverMimeType,
        fileSizeBytes: dataIn.coverFileSizeBytes,
      });
    } catch {
      /* ignore cover attach errors */
    }
  }

  return rowToProject(savedRow);
};

type ProjectPatchWithCover = ProjectPatch & {
  coverStoragePath?: string;
  coverImageUrl?: string;
  coverMimeType?: string;
  coverFileSizeBytes?: number;
};

export const updateProjectById = async (
  id: string | number,
  patch: ProjectPatchWithCover
): Promise<ProjectRecord | null> => {
  const payload = payloadToDb(patch);

  const supabase = createAdminClient();
  const table = supabase.from("projects") as any;
  const { data, error } = await table
    .update(payload)
    .eq("id", id)
    .select()
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(`Supabase updateProjectById: ${error.message}`);
  if (!data) return null;
  const savedRow = data as DbRow;

  if (patch.coverStoragePath || patch.coverImageUrl) {
    try {
      let finalStoragePath = patch.coverStoragePath || "";
      let finalPublicUrl =
        patch.coverImageUrl ||
        coverPathToPublicUrl(patch.coverStoragePath) ||
        "";

      // إذا كانت الصورة فـي مجلد مؤقت، ننقلها للمجلد النهائي للمشروع
      if (finalStoragePath.startsWith("projects/temp_")) {
        const fileName = finalStoragePath.split("/").pop();
        if (fileName) {
          const targetPath = `projects/${savedRow.id}/${fileName}`;
          const bucket = supabase.storage.from(PUBLIC_BUCKET) as any;
          const { error: copyErr } = await bucket.copy(finalStoragePath, targetPath);
          if (!copyErr) {
            try { await bucket.remove([finalStoragePath]); } catch { /* ignore */ }
            finalStoragePath = targetPath;
            finalPublicUrl = coverPathToPublicUrl(targetPath) || finalPublicUrl;
          }
        }
      }

      await upsertProjectCover({
        projectId: savedRow.id,
        storagePath: finalStoragePath,
        publicUrl: finalPublicUrl,
        title: `${patch.title || savedRow.title} — صورة الغلاف`,
        mimeType: patch.coverMimeType,
        fileSizeBytes: patch.coverFileSizeBytes,
      });
    } catch {
      /* ignore */
    }
  }

  return rowToProject(savedRow);
};

export const deleteProjectById = async (
  id: string | number
): Promise<boolean> => {
  const supabase = createAdminClient();
  const table = supabase.from("projects") as any;

  // ملاحظة: حذف الملفات من Storage يتم تلقائياً
  // 1. إما بواسطة ON DELETE CASCADE على جدول project_assets يزيل السجلات
  // 2. نحن هنا نحذف أولاً السجلات يدوياً مع حذف الملفات للتأكيد (قابل للتعديل)
  try {
    const { data } = await (
      supabase.from("project_assets") as any
    )
      .select("storage_path")
      .eq("project_id", id);
    const paths = ((data as { storage_path?: string | null }[]) || [])
      .map((a) => a.storage_path)
      .filter((x): x is string => Boolean(x));
    if (paths.length > 0) {
      try {
        const bucket = supabase.storage.from("masakendata") as any;
        await bucket.remove(paths);
      } catch {
        /* ignore */
      }
    }
  } catch {
    /* ignore */
  }

  const { error } = await table.delete().eq("id", id);
  if (error) throw new Error(`Supabase deleteProjectById: ${error.message}`);
  return true;
};

export const removeCoverFile = async (coverPath: string): Promise<void> => {
  const supabase = createAdminClient();
  try {
    const bucket = supabase.storage.from("masakendata") as any;
    await bucket.remove([coverPath]);
  } catch {
    /* ignore */
  }
};
