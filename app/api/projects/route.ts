import { requireAdmin } from "@/lib/auth/requireAdmin";
import { hasValidModelDimensions, isBuildingModelConfig } from "@/lib/types/building-model";
import { NextResponse } from "next/server";
import {
  getAllProjects,
  createProject,
} from "@/lib/data/projectsSupabase";
import type { ProjectRecord } from "@/lib/types/project";
import {
  STATUS_OPTIONS,
  ORIENTATION_OPTIONS,
  calcTotalUnits,
} from "@/lib/types/project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CreatePayload = Omit<
  ProjectRecord,
  "id" | "createdAt" | "updatedAt" | "totalUnits"
> & {
  totalUnits: number;
  coverStoragePath?: string;
  coverImageUrl?: string;
  coverMimeType?: string;
  coverFileSizeBytes?: number;
};

const validatePayload = (raw: unknown):
  | { ok: true; data: CreatePayload }
  | { ok: false; error: string; status?: number } => {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "البيانات غير صالحة", status: 400 };
  }
  const obj = raw as Record<string, unknown>;
  const buildingModel = obj.buildingModel;
  if (buildingModel != null && !isBuildingModelConfig(buildingModel)) {
    return { ok: false, error: "إعدادات المجسّم غير صالحة" };
  }

  const projectNumber = String(obj.projectNumber ?? "").trim();
  const title = String(obj.title ?? "").trim();
  const locationText = String(obj.locationText ?? "").trim();

  if (!projectNumber) return { ok: false, error: "رقم المشروع مطلوب" };
  if (!title) return { ok: false, error: "اسم المشروع مطلوب" };
  if (!locationText) return { ok: false, error: "الموقع الوصفـي مطلوب" };

  const locationUrl =
    obj.locationUrl === undefined || obj.locationUrl === null || obj.locationUrl === ""
      ? undefined
      : String(obj.locationUrl);
  if (locationUrl && !/^https?:\/\//i.test(locationUrl)) {
    return { ok: false, error: "رابط الموقع يجب أن يبدأ بـ http:// أو https://" };
  }

  const parseNum = (v: unknown, fallback = 0): number => {
    if (v === null || v === undefined || v === "") return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };

  const floorsCount = parseNum(obj.floorsCount, 0);
  const unitsPerFloor = parseNum(obj.unitsPerFloor, 0);
  const hasRoofFloor = Boolean(obj.hasRoofFloor);
  const roofUnits = hasRoofFloor ? parseNum(obj.roofUnits, 0) : 0;
  if (buildingModel && (!hasValidModelDimensions(buildingModel, floorsCount, unitsPerFloor, roofUnits) || (hasRoofFloor && roofUnits === 0))) {
    return { ok: false, error: "عدد الأدوار أو الوحدات لا يطابق نموذج المجسّم" };
  }
  const totalUnits = calcTotalUnits(floorsCount, unitsPerFloor, hasRoofFloor, roofUnits);

  let orientation: ProjectRecord["orientation"] | undefined = undefined;
  if (typeof obj.orientation === "string" && obj.orientation.length > 0) {
    const asEnum = obj.orientation as ProjectRecord["orientation"];
    if (
      (ORIENTATION_OPTIONS as readonly string[]).includes(
        asEnum as unknown as string
      )
    ) {
      orientation = asEnum;
    }
  }

  const status =
    obj.status && STATUS_OPTIONS.includes(obj.status as ProjectRecord["status"])
      ? (obj.status as ProjectRecord["status"])
      : ("قريباً" as ProjectRecord["status"]);

  const latitude =
    obj.latitude === null || obj.latitude === undefined || obj.latitude === ""
      ? undefined
      : Number(obj.latitude);
  const longitude =
    obj.longitude === null || obj.longitude === undefined || obj.longitude === ""
      ? undefined
      : Number(obj.longitude);

  const city = (() => {
    if (obj.city && String(obj.city).trim() !== "") return String(obj.city).trim();
    const loc = String(locationText || "").trim();
    if (!loc) return "جدة";
    const parts = loc.split(/[،,،\-]/).map((p) => p.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
    return "جدة";
  })();

  return {
    ok: true,
    data: {
      projectNumber,
      title,
      city,
      locationText,
      locationUrl,
      latitude:
        latitude !== undefined && Number.isFinite(latitude) ? latitude : undefined,
      longitude:
        longitude !== undefined && Number.isFinite(longitude) ? longitude : undefined,
      orientation,
      floorsCount,
      unitsPerFloor,
      hasRoofFloor,
      roofUnits,
      buildingModel: buildingModel ?? undefined,
      status,
      coverImageUrl:
        obj.coverImageUrl !== null &&
        obj.coverImageUrl !== undefined &&
        obj.coverImageUrl !== ""
          ? String(obj.coverImageUrl)
          : obj.imageUrl !== null &&
              obj.imageUrl !== undefined &&
              obj.imageUrl !== ""
            ? String(obj.imageUrl)
            : undefined,
      coverStoragePath:
        obj.coverStoragePath !== null &&
        obj.coverStoragePath !== undefined &&
        obj.coverStoragePath !== ""
          ? String(obj.coverStoragePath)
          : obj.coverPath !== null &&
              obj.coverPath !== undefined &&
              obj.coverPath !== ""
            ? String(obj.coverPath)
            : undefined,
      coverMimeType:
        obj.coverMimeType !== null &&
        obj.coverMimeType !== undefined &&
        obj.coverMimeType !== ""
          ? String(obj.coverMimeType)
          : undefined,
      coverFileSizeBytes:
        obj.coverFileSizeBytes === null ||
        obj.coverFileSizeBytes === undefined ||
        obj.coverFileSizeBytes === ""
          ? undefined
          : Number(obj.coverFileSizeBytes) || undefined,
      totalUnits,
    },
  };
};

export async function GET() {
  try {
    const list = await getAllProjects();
    return NextResponse.json({ ok: true as const, projects: list });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    // 🔒 تحقق من أن المستخدم Admin قبل قراءة البيانات أو تنفـيذ أي شيء
    const auth = await requireAdmin();

    if (!auth.ok) {
      return NextResponse.json(
        {
          ok: false as const,
          error: auth.error,
        },
        {
          status: auth.status,
        }
      );
    }

    let raw: unknown;

    try {
      raw = await request.json();
    } catch {
      return NextResponse.json(
        {
          ok: false as const,
          error: "البيانات المرسلة ليست JSON صالح",
        },
        {
          status: 400,
        }
      );
    }

    const validated = validatePayload(raw);

    if (!validated.ok) {
      return NextResponse.json(
        {
          ok: false as const,
          error: validated.error,
        },
        {
          status: validated.status ?? 400,
        }
      );
    }

    const created = await createProject(validated.data);

    return NextResponse.json(
      {
        ok: true as const,
        project: created,
      },
      {
        status: 201,
      }
    );
  } catch (e) {
    const msg =
      e instanceof Error
        ? e.message
        : "خطأ غير معروف";

    return NextResponse.json(
      {
        ok: false as const,
        error: msg,
      },
      {
        status: 500,
      }
    );
  }
}
