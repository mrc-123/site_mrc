/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import {
  getTemplatesByProjectId,
  getTemplateById,
  createTemplate,
  updateTemplateById,
  deleteTemplateById,
} from "@/lib/data/unitTemplatesSupabase";
import {
  TEMPLATE_ORIENTATION_OPTIONS,
  TEMPLATE_STATUS_OPTIONS,
  UNIT_TYPE_OPTIONS,
  type UnitTemplateRecord,
} from "@/lib/types/project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CreatePayload = Partial<UnitTemplateRecord> & { projectId: string };
type PatchPayload = Partial<UnitTemplateRecord> & { id?: string };

const validateCreate = (obj: any): CreatePayload => {
  const projectId = String(obj.projectId ?? obj.project_id ?? "").trim();
  if (!projectId) throw new Error("projectId مطلوب");
  const title = String(obj.title ?? "").trim();
  if (!title) throw new Error("اسم النموذج مطلوب");
  const code = String(obj.code ?? "").trim();
  if (!code) throw new Error("كود النموذج مطلوب");

  const unitTypeRaw = obj.unitType ?? obj.unit_type ?? "apartment";
  const unitType = UNIT_TYPE_OPTIONS.includes(unitTypeRaw as any)
    ? (unitTypeRaw as UnitTemplateRecord["unitType"])
    : "apartment";

  const statusRaw = obj.status ?? "active";
  const status = TEMPLATE_STATUS_OPTIONS.includes(statusRaw as any)
    ? (statusRaw as UnitTemplateRecord["status"])
    : "active";

  const orientationRaw = obj.orientation ?? null;
  const orientation =
    orientationRaw === null ||
    orientationRaw === undefined ||
    orientationRaw === ""
      ? undefined
      : TEMPLATE_ORIENTATION_OPTIONS.includes(orientationRaw as any)
        ? (orientationRaw as UnitTemplateRecord["orientation"])
        : undefined;

  const toNum = (v: any, fallback = 0) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };
  const toNumOrUndef = (v: any) =>
    v === undefined || v === null || v === "" ? undefined : Number(v) || 0;
  const toBool = (v: any, fallback = false) => {
    if (v === null || v === undefined) return fallback;
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    const s = String(v).toLowerCase();
    return s === "1" || s === "true" || s === "on";
  };

  return {
    projectId,
    title,
    code,
    unitType,
    status,
    bedroomsCount: toNum(obj.bedroomsCount ?? obj.bedrooms_count, 0),
    bathroomsCount: toNum(obj.bathroomsCount ?? obj.bathrooms_count, 0),
    builtUpAreaSqm: toNumOrUndef(obj.builtUpAreaSqm ?? obj.built_up_area_sqm),
    netAreaSqm: toNumOrUndef(obj.netAreaSqm ?? obj.net_area_sqm),
    floorCountTemplate: toNum(
      obj.floorCountTemplate ?? obj.floor_count_template,
      1
    ),
    hasParking: toBool(obj.hasParking ?? obj.has_parking, false),
    hasBalcony: toBool(obj.hasBalcony ?? obj.has_balcony, false),
    hasGarden: toBool(obj.hasGarden ?? obj.has_garden, false),
    hasMaidRoom: toBool(obj.hasMaidRoom ?? obj.has_maid_room, false),
    hasStorage: toBool(obj.hasStorage ?? obj.has_storage, false),
    hasSwimmingPool: toBool(
      obj.hasSwimmingPool ?? obj.has_swimming_pool,
      false
    ),
    hasRoofTerrace: toBool(obj.hasRoofTerrace ?? obj.has_roof_terrace, false),
    hasElevatorAccess: toBool(
      obj.hasElevatorAccess ?? obj.has_elevator_access,
      false
    ),
    hasFurniture: toBool(obj.hasFurniture ?? obj.has_furniture, false),
    orientation,
    basePrice: toNum(obj.basePrice ?? obj.base_price, 0),
    currency: String(obj.currency ?? "SAR").toUpperCase() || "SAR",
    shortDescription:
      obj.shortDescription ?? obj.short_description ?? undefined,
    description: obj.description ?? undefined,
    sortOrder: toNum(obj.sortOrder ?? obj.sort_order, 0),
    // حقول الغلاف:
    coverImageUrl:
      obj.coverImageUrl ?? obj.cover_image_url ?? undefined,
    coverStoragePath:
      obj.coverStoragePath ?? obj.cover_storage_path ?? undefined,
    coverMimeType: obj.coverMimeType ?? obj.cover_mime_type ?? undefined,
    coverFileSizeBytes:
      obj.coverFileSizeBytes ?? obj.cover_file_size_bytes ?? undefined,
  } as any;
};

const validatePatch = (obj: any): PatchPayload => {
  const clean: any = {};
  const fill = validateCreate({ ...obj, projectId: obj.projectId ?? "0", title: obj.title ?? "_", code: obj.code ?? "_" });
  for (const [key, value] of Object.entries(fill)) {
    // تجاهل الحقول الإلزامية التي ربما كانت وهمية لتفادي خطأ الفاليديتر
    if (key === "title" && !obj.title && !obj.Title) continue;
    if (key === "code" && !obj.code && !obj.Code) continue;
    if (key === "projectId" && !(obj.projectId || obj.project_id)) continue;
    if (obj[key] === undefined && (obj as any)[snake(key)] === undefined) {
      continue;
    }
    (clean as any)[key] = value;
  }
  return clean;
};

const snake = (camel: string) =>
  camel.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

// GET: ?projectId=... (جلب كل نماذج المشروع)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");
    const id = searchParams.get("id");
    if (id) {
      const tpl = await getTemplateById(id, { loadCover: true });
      if (!tpl) {
        return NextResponse.json(
          { ok: false as const, error: "النموذج غير موجود" },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true as const, data: tpl });
    }
    if (!projectId) {
      return NextResponse.json(
        { ok: false as const, error: "projectId مطلوب" },
        { status: 400 }
      );
    }
    const data = await getTemplatesByProjectId(projectId, { loadCover: true });
    return NextResponse.json({ ok: true as const, data });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 500 }
    );
  }
}

// POST: إنشاء نموذج جديد
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = validateCreate(body);
    const created = await createTemplate(payload);
    return NextResponse.json({ ok: true as const, data: created });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 400 }
    );
  }
}

// PATCH: تعديل نموذج موجود (?id=...)
export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const body = await request.json();
    const patch = validatePatch({ ...body, id });
    if (!id && !patch.id) {
      return NextResponse.json(
        { ok: false as const, error: "id النموذج مطلوب" },
        { status: 400 }
      );
    }
    const updated = await updateTemplateById(id ?? (patch.id as string), patch);
    if (!updated) {
      return NextResponse.json(
        { ok: false as const, error: "فشل التعديل — النموذج غير موجود" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true as const, data: updated });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 400 }
    );
  }
}

// DELETE: حذف نموذج (?id=...)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { ok: false as const, error: "id النموذج مطلوب" },
        { status: 400 }
      );
    }
    const ok = await deleteTemplateById(id);
    if (!ok) {
      return NextResponse.json(
        { ok: false as const, error: "فشل حذف النموذج (قد تكون وحدات مرتبطة به)" },
        { status: 500 }
      );
    }
    return NextResponse.json({ ok: true as const });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 500 }
    );
  }
}
