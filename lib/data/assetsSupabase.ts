/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAdminClient } from "@/lib/supabase/admin";
import type { ProjectAsset, ProjectAssetType } from "@/lib/types/project";
import { coverPathToPublicUrl } from "@/lib/data/projectsSupabase";

type DbRow = {
  id: number | string;
  project_id?: number | string | null;
  unit_template_id?: number | string | null;
  project_unit_id?: number | string | null;
  asset_type: string;
  title?: string | null;
  description?: string | null;
  storage_path: string;
  public_url: string;
  mime_type?: string | null;
  file_size_bytes?: number | string | null;
  sort_order: number;
  is_primary: boolean;
  uploaded_by?: string | null;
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

export const rowToAsset = (row: DbRow): ProjectAsset => {
  let publicUrl = row.public_url;
  if (!publicUrl && row.storage_path) {
    const fallback = coverPathToPublicUrl(row.storage_path);
    if (fallback) publicUrl = fallback;
  }
  return {
    id: String(row.id),
    projectId:
      row.project_id !== null && row.project_id !== undefined
        ? String(row.project_id)
        : undefined,
    unitTemplateId:
      row.unit_template_id !== null && row.unit_template_id !== undefined
        ? String(row.unit_template_id)
        : undefined,
    projectUnitId:
      row.project_unit_id !== null && row.project_unit_id !== undefined
        ? String(row.project_unit_id)
        : undefined,
    assetType: (row.asset_type as ProjectAssetType) || "misc",
    title: row.title ?? undefined,
    description: row.description ?? undefined,
    storagePath: row.storage_path,
    publicUrl,
    mimeType: row.mime_type ?? undefined,
    fileSizeBytes: toNumberOrUndef(row.file_size_bytes),
    sortOrder: Number(row.sort_order) || 0,
    isPrimary: Boolean(row.is_primary),
    uploadedBy: row.uploaded_by ?? undefined,
    createdAt: toTsDateOrUndef(row.created_at),
    updatedAt: toTsDateOrUndef(row.updated_at),
  };
};

type AssetInsert = Omit<ProjectAsset, "id" | "createdAt" | "updatedAt">;
type AssetPatch = Partial<Omit<ProjectAsset, "id" | "createdAt">>;

const assetToDb = (a: AssetInsert | AssetPatch): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  if ("projectId" in a)
    out.project_id = a.projectId !== undefined ? Number(a.projectId) : null;
  if ("unitTemplateId" in a)
    out.unit_template_id =
      a.unitTemplateId !== undefined ? Number(a.unitTemplateId) : null;
  if ("projectUnitId" in a)
    out.project_unit_id =
      a.projectUnitId !== undefined ? Number(a.projectUnitId) : null;
  if ("assetType" in a) out.asset_type = a.assetType;
  if ("title" in a) out.title = a.title ?? null;
  if ("description" in a) out.description = a.description ?? null;
  if ("storagePath" in a) out.storage_path = a.storagePath;
  if ("publicUrl" in a) out.public_url = a.publicUrl;
  if ("mimeType" in a) out.mime_type = a.mimeType ?? null;
  if ("fileSizeBytes" in a) out.file_size_bytes = a.fileSizeBytes ?? null;
  if ("sortOrder" in a) out.sort_order = a.sortOrder ?? 0;
  if ("isPrimary" in a) out.is_primary = a.isPrimary ?? false;
  if ("uploadedBy" in a) out.uploaded_by = a.uploadedBy ?? null;
  return out;
};

export { type AssetInsert, type AssetPatch };

export const getAssetsByProjectId = async (
  projectId: string | number,
  assetType?: ProjectAssetType
): Promise<ProjectAsset[]> => {
  const supabase = createAdminClient();
  const table = supabase.from("project_assets") as any;
  let q = table.select("*").eq("project_id", projectId);
  if (assetType) q = q.eq("asset_type", assetType);
  q = q.order("sort_order", { ascending: true }).order("created_at", { ascending: false });
  const { data, error } = await q;
  if (error) throw new Error(`Supabase getAssetsByProjectId: ${error.message}`);
  return ((data as DbRow[]) || []).map(rowToAsset);
};

export const getPrimaryCoverByProjectId = async (
  projectId: string | number
): Promise<ProjectAsset | null> => {
  const supabase = createAdminClient();
  const table = supabase.from("project_assets") as any;
  const { data, error } = await table
    .select("*")
    .eq("project_id", projectId)
    .eq("asset_type", "cover")
    .order("is_primary", { ascending: false })
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Supabase getPrimaryCoverByProjectId: ${error.message}`);
  return data ? rowToAsset(data as DbRow) : null;
};

export const createAsset = async (
  dataIn: AssetInsert
): Promise<ProjectAsset> => {
  const payload = assetToDb(dataIn);
  const supabase = createAdminClient();
  const table = supabase.from("project_assets") as any;

  if (dataIn.isPrimary && dataIn.assetType === "cover") {
    try {
      await table
        .update({ is_primary: false })
        .eq("project_id", dataIn.projectId)
        .eq("asset_type", "cover");
    } catch {
      /* ignore */
    }
  }

  const { data, error } = await table
    .insert(payload)
    .select()
    .limit(1)
    .single();
  if (error) throw new Error(`Supabase createAsset: ${error.message}`);
  return rowToAsset(data as DbRow);
};

export const updateAssetById = async (
  id: string | number,
  patch: AssetPatch
): Promise<ProjectAsset | null> => {
  const payload = assetToDb(patch);
  const supabase = createAdminClient();
  const table = supabase.from("project_assets") as any;
  const { data, error } = await table
    .update(payload)
    .eq("id", id)
    .select()
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Supabase updateAssetById: ${error.message}`);
  return data ? rowToAsset(data as DbRow) : null;
};

export const deleteAssetById = async (
  id: string | number,
  { removeFromStorage = true }: { removeFromStorage?: boolean } = {}
): Promise<boolean> => {
  const supabase = createAdminClient();
  const table = supabase.from("project_assets") as any;

  if (removeFromStorage) {
    try {
      const { data } = await table
        .select("storage_path")
        .eq("id", id)
        .limit(1)
        .maybeSingle();
      const storagePath = (data as { storage_path?: string | null } | null)
        ?.storage_path;
      if (storagePath) {
        try {
          const bucket = supabase.storage.from("masakendata") as any;
          await bucket.remove([storagePath]);
        } catch {
          /* ignore storage errors */
        }
      }
    } catch {
      /* ignore */
    }
  }

  const { error } = await table.delete().eq("id", id);
  if (error) throw new Error(`Supabase deleteAssetById: ${error.message}`);
  return true;
};

export const upsertProjectCover = async (params: {
  projectId: string | number;
  storagePath: string;
  publicUrl: string;
  title?: string;
  mimeType?: string;
  fileSizeBytes?: number;
}): Promise<ProjectAsset> => {
  const { projectId, storagePath, publicUrl, title, mimeType, fileSizeBytes } =
    params;

  void createAdminClient; // client used via nested functions below; keep import to avoid mistakes

  const existingCovers = await getAssetsByProjectId(projectId, "cover");
  if (existingCovers.length > 0) {
    for (const c of existingCovers) {
      try {
        await deleteAssetById(c.id, { removeFromStorage: true });
      } catch {
        /* ignore */
      }
    }
  }

  return createAsset({
    projectId: String(projectId),
    assetType: "cover",
    title: title || "صورة الغلاف الرئيسية",
    storagePath,
    publicUrl,
    mimeType,
    fileSizeBytes,
    sortOrder: 0,
    isPrimary: true,
  });
};

// ============================================================
// ★ Helper: جلب الملفات بناءً على أي هدف (مشروع / نموذج / وحدة)
// ============================================================

export const getAssetsByTemplateId = async (
  templateId: string | number,
  assetType?: ProjectAssetType
): Promise<ProjectAsset[]> => {
  const supabase = createAdminClient();
  const table = supabase.from("project_assets") as any;
  let q = table.select("*").eq("unit_template_id", Number(templateId));
  if (assetType) q = q.eq("asset_type", assetType);
  q = q
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  const { data, error } = await q;
  if (error) throw new Error(`getAssetsByTemplateId: ${error.message}`);
  return ((data as DbRow[]) || []).map(rowToAsset);
};

export async function getFloorPlansByTemplateIds(templateIds: string[]): Promise<ProjectAsset[]> {
  if (!templateIds.length) return [];
  const { data, error } = await createAdminClient()
    .from("project_assets")
    .select("*")
    .in("unit_template_id", templateIds)
    .eq("asset_type", "unit_template_floor_plan")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw new Error(`getFloorPlansByTemplateIds: ${error.message}`);
  return (data ?? []).map(rowToAsset);
}

export const getAssetsByUnitId = async (
  unitId: string | number,
  assetType?: ProjectAssetType
): Promise<ProjectAsset[]> => {
  const supabase = createAdminClient();
  const table = supabase.from("project_assets") as any;
  let q = table.select("*").eq("project_unit_id", Number(unitId));
  if (assetType) q = q.eq("asset_type", assetType);
  q = q
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  const { data, error } = await q;
  if (error) throw new Error(`getAssetsByUnitId: ${error.message}`);
  return ((data as DbRow[]) || []).map(rowToAsset);
};

// ============================================================
// ★ Helper: Upsert أصول مخصصة حسب نوعها + الهدف
//   (تُحذف الأصول القديمة من نفس النوع قبل الإضافة الجديدة — للتعويض)
// ============================================================

export const upsertAssetByType = async (
  payload: AssetInsert,
  targetAssetType: ProjectAssetType
): Promise<ProjectAsset> => {
  let existing: ProjectAsset[] = [];
  if (
    payload.unitTemplateId !== undefined &&
    payload.unitTemplateId !== null &&
    String(payload.unitTemplateId) !== ""
  ) {
    existing = await getAssetsByTemplateId(
      payload.unitTemplateId,
      targetAssetType
    );
  } else if (
    payload.projectUnitId !== undefined &&
    payload.projectUnitId !== null &&
    String(payload.projectUnitId) !== ""
  ) {
    existing = await getAssetsByUnitId(payload.projectUnitId, targetAssetType);
  } else if (
    payload.projectId !== undefined &&
    payload.projectId !== null &&
    String(payload.projectId) !== ""
  ) {
    existing = await getAssetsByProjectId(payload.projectId, targetAssetType);
  }
  for (const a of existing) {
    try {
      await deleteAssetById(a.id, { removeFromStorage: true });
    } catch {
      /* ignore */
    }
  }
  const finalPayload: AssetInsert = {
    ...payload,
    assetType: targetAssetType,
    isPrimary:
      payload.isPrimary !== undefined
        ? payload.isPrimary
        : ["cover", "unit_template_cover", "unit_photo"].includes(
            targetAssetType
          ),
  };
  return createAsset(finalPayload);
};


