import { hasValidModelDimensions, isBuildingModelConfig } from "@/lib/types/building-model";
import { NextResponse } from "next/server";
import {
  getProjectById,
  updateProjectById,
  deleteProjectById,
} from "@/lib/data/projectsSupabase";
import type { ProjectRecord } from "@/lib/types/project";
import {
  STATUS_OPTIONS,
  ORIENTATION_OPTIONS,
} from "@/lib/types/project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PatchPayload = Partial<
  Omit<ProjectRecord, "id" | "createdAt" | "updatedAt" | "totalUnits">
> & {
  coverStoragePath?: string;
  coverImageUrl?: string;
  coverMimeType?: string;
  coverFileSizeBytes?: number;
};

const validatePatch = (raw: unknown):
  | { ok: true; data: PatchPayload }
  | { ok: false; error: string; status?: number } => {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "البيانات غير صالحة", status: 400 };
  }
  const obj = raw as Record<string, unknown>;
  const out: PatchPayload = {};
  if (obj.buildingModel !== undefined) {
    if (obj.buildingModel !== null && !isBuildingModelConfig(obj.buildingModel)) {
      return { ok: false, error: "إعدادات المجسّم غير صالحة" };
    }
    out.buildingModel = obj.buildingModel;
  }

  if (obj.projectNumber !== undefined) {
    const v = String(obj.projectNumber).trim();
    if (!v) return { ok: false, error: "رقم المشروع لا يمكن أن يكون فارغاً" };
    out.projectNumber = v;
  }
  if (obj.title !== undefined) {
    const v = String(obj.title).trim();
    if (!v) return { ok: false, error: "اسم المشروع لا يمكن أن يكون فارغاً" };
    out.title = v;
  }
  if (obj.locationText !== undefined) {
    const v = String(obj.locationText).trim();
    if (!v) return { ok: false, error: "الموقع الوصفـي لا يمكن أن يكون فارغاً" };
    out.locationText = v;
  }
  if (obj.locationUrl !== undefined) {
    if (obj.locationUrl === null || obj.locationUrl === "") {
      out.locationUrl = undefined;
    } else {
      const v = String(obj.locationUrl);
      if (!/^https?:\/\//i.test(v)) {
        return {
          ok: false,
          error: "رابط الموقع يجب أن يبدأ بـ http:// أو https://",
        };
      }
      out.locationUrl = v;
    }
  }

  const parseNum = (v: unknown): number | undefined => {
    if (v === null || v === undefined || v === "") return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };

  if (obj.latitude !== undefined) {
    const v = parseNum(obj.latitude);
    out.latitude = v;
  }
  if (obj.longitude !== undefined) {
    const v = parseNum(obj.longitude);
    out.longitude = v;
  }

  if (obj.orientation !== undefined) {
    if (obj.orientation === null || obj.orientation === "") {
      out.orientation = undefined;
    } else if (typeof obj.orientation === "string") {
      const asEnum = obj.orientation as ProjectRecord["orientation"];
      if (
        (ORIENTATION_OPTIONS as readonly string[]).includes(
          asEnum as unknown as string
        )
      ) {
        out.orientation = asEnum;
      } else {
        return { ok: false, error: "اتجاه المشروع غير صالح" };
      }
    } else {
      return { ok: false, error: "اتجاه المشروع غير صالح" };
    }
  }

  const parseIntStrict = (v: unknown): number | undefined => {
    if (v === null || v === undefined || v === "") return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : undefined;
  };

  if (obj.floorsCount !== undefined) {
    const v = parseIntStrict(obj.floorsCount);
    if (v === undefined) return { ok: false, error: "عدد الأدوار غير صالح" };
    out.floorsCount = v;
  }
  if (obj.unitsPerFloor !== undefined) {
    const v = parseIntStrict(obj.unitsPerFloor);
    if (v === undefined) return { ok: false, error: "عدد وحدات الدور غير صالح" };
    out.unitsPerFloor = v;
  }
  if (obj.hasRoofFloor !== undefined) {
    out.hasRoofFloor = Boolean(obj.hasRoofFloor);
  }
  if (obj.roofUnits !== undefined) {
    const v = parseIntStrict(obj.roofUnits);
    if (v === undefined) return { ok: false, error: "وحدات الروف غير صالحة" };
    out.roofUnits = v;
  }

  if (obj.status !== undefined) {
    if (STATUS_OPTIONS.includes(obj.status as ProjectRecord["status"])) {
      out.status = obj.status as ProjectRecord["status"];
    } else {
      return { ok: false, error: "حالة المشروع غير صالحة" };
    }
  }

  if (obj.coverImageUrl !== undefined) {
    out.coverImageUrl =
      obj.coverImageUrl === null || obj.coverImageUrl === ""
        ? undefined
        : String(obj.coverImageUrl);
  } else if (obj.imageUrl !== undefined) {
    out.coverImageUrl =
      obj.imageUrl === null || obj.imageUrl === ""
        ? undefined
        : String(obj.imageUrl);
  }
  if (obj.coverStoragePath !== undefined) {
    out.coverStoragePath =
      obj.coverStoragePath === null || obj.coverStoragePath === ""
        ? undefined
        : String(obj.coverStoragePath);
  } else if (obj.coverPath !== undefined) {
    out.coverStoragePath =
      obj.coverPath === null || obj.coverPath === ""
        ? undefined
        : String(obj.coverPath);
  }
  if (obj.coverMimeType !== undefined) {
    out.coverMimeType =
      obj.coverMimeType === null || obj.coverMimeType === ""
        ? undefined
        : String(obj.coverMimeType);
  }
  if (obj.coverFileSizeBytes !== undefined) {
    out.coverFileSizeBytes =
      obj.coverFileSizeBytes === null ||
      obj.coverFileSizeBytes === undefined ||
      obj.coverFileSizeBytes === ""
        ? undefined
        : Number(obj.coverFileSizeBytes) || undefined;
  }

  return { ok: true, data: out };
};

export async function GET(
  _request: Request,
  segment: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await segment.params;
    const project = await getProjectById(id);
    if (!project) {
      return NextResponse.json(
        { ok: false as const, error: "المشروع غير موجود" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true as const, project });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  segment: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await segment.params;

    const exists = await getProjectById(id);
    if (!exists) {
      return NextResponse.json(
        { ok: false as const, error: "المشروع غير موجود" },
        { status: 404 }
      );
    }

    let raw: unknown;
    try {
      raw = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false as const, error: "البيانات المرسلة ليست JSON صالح" },
        { status: 400 }
      );
    }

    const validated = validatePatch(raw);
    if (!validated.ok) {
      return NextResponse.json(
        { ok: false as const, error: validated.error },
        { status: validated.status ?? 400 }
      );
    }

    const patch = validated.data;
    if (patch.buildingModel !== undefined) {
      const { buildingModel, floorsCount, unitsPerFloor, hasRoofFloor, roofUnits } = { ...exists, ...patch };
      if (buildingModel && (!hasValidModelDimensions(buildingModel, floorsCount, unitsPerFloor, hasRoofFloor ? roofUnits : 0) || (hasRoofFloor && roofUnits === 0))) {
        return NextResponse.json({ ok: false, error: "عدد الأدوار أو الوحدات لا يطابق نموذج المجسّم" }, { status: 400 });
      }
    }
    const updated = await updateProjectById(id, patch);
    if (!updated) {
      return NextResponse.json(
        { ok: false as const, error: "تعذر تحديث المشروع" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true as const, project: updated });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  segment: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await segment.params;
    const exists = await getProjectById(id);
    if (!exists) {
      return NextResponse.json(
        { ok: false as const, error: "المشروع غير موجود" },
        { status: 404 }
      );
    }
    await deleteProjectById(id);
    return NextResponse.json({ ok: true as const });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 500 }
    );
  }
}
