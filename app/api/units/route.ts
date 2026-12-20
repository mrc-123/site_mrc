/* eslint-disable @typescript-eslint/no-explicit-any */
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { NextResponse } from "next/server";
import {
  getUnitsByProjectId,
  getUnitById,
  createUnit,
  updateUnitById,
  deleteUnitById,
  bulkGenerateUnits,
  getProjectUnitStats,
} from "@/lib/data/unitsSupabase";
import { UNIT_STATUS_OPTIONS, type ProjectUnitRecord } from "@/lib/types/project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const snake = (camel: string) =>
  camel.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

const toNum = (v: any, fallback?: number) => {
  if (v === null || v === undefined || v === "") {
    return fallback === undefined ? undefined : fallback;
  }
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return n;
};

const toBool = (v: any, fallback = false) => {
  if (v === null || v === undefined) return fallback;
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  const s = String(v).toLowerCase();
  return s === "1" || s === "true" || s === "on";
};

const validateStatus = (s: any): ProjectUnitRecord["status"] | undefined => {
  if (!s) return undefined;
  return UNIT_STATUS_OPTIONS.includes(s as any)
    ? (s as ProjectUnitRecord["status"])
    : undefined;
};

// جلب بيانات وحدة أو كل وحدات مشروع
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const projectId = searchParams.get("projectId");
    const stats = searchParams.get("stats");

    if (stats !== null && projectId) {
      const data = await getProjectUnitStats(projectId);
      return NextResponse.json({ ok: true as const, data });
    }

    if (id) {
      const u = await getUnitById(id);
      if (!u) {
        return NextResponse.json(
          { ok: false as const, error: "الوحدة غير موجودة" },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true as const, data: u });
    }
    if (!projectId) {
      return NextResponse.json(
        { ok: false as const, error: "projectId أو id مطلوب" },
        { status: 400 }
      );
    }
    const filters: Parameters<typeof getUnitsByProjectId>[1] = {};
    if (searchParams.get("status"))
      filters.status = searchParams.get("status") as any;
    if (searchParams.get("building"))
      filters.building = searchParams.get("building") as string;
    if (searchParams.get("floor"))
      filters.floor = Number(searchParams.get("floor") as string);
    if (searchParams.get("templateId"))
      filters.templateId = searchParams.get("templateId") as string;

    const data = await getUnitsByProjectId(projectId, filters);
    return NextResponse.json({ ok: true as const, data });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 500 }
    );
  }
}

// إنشاء وحدة واحدة
export async function POST(request: Request) {
  try {
    // 🔒 أول شيء: تحقق أن المستخدم Admin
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

    // من هنا يبدأ كودك القديم كما هو
    const body = await request.json();

    const projectId = String(
      body.projectId ?? body.project_id ?? ""
    ).trim();

    const templateId = String(
      body.templateId ?? body.template_id ?? ""
    ).trim();

    const unitNumber = String(
      body.unitNumber ?? body.unit_number ?? ""
    ).trim();

    if (!projectId || !templateId || !unitNumber) {
      return NextResponse.json(
        {
          ok: false as const,
          error:
            "projectId, templateId, unitNumber كلها حقول إلزامية لإنشاء وحدة",
        },
        {
          status: 400,
        }
      );
    }

    const payload: any = {
      projectId,
      templateId,
      unitNumber,
    };

    if (body.buildingName || body.building_name) {
      payload.buildingName = String(
        body.buildingName ?? body.building_name ?? ""
      );
    }

    const floor = toNum(
      body.floorNumber ?? body.floor_number
    );

    if (floor !== undefined) {
      payload.floorNumber = floor;
    }

    const seq = toNum(
      body.unitSequenceInFloor ??
        body.unit_sequence_in_floor
    );

    if (seq !== undefined) {
      payload.unitSequenceInFloor = seq;
    }

    const status = validateStatus(body.status);

    if (status) {
      payload.status = status;
    }

    const price = toNum(
      body.listingPrice ?? body.listing_price
    );

    if (price !== undefined) {
      payload.listingPrice = price;
    }

    if (body.currency) {
      payload.currency = String(
        body.currency
      ).toUpperCase();
    }

    if (body.customerName || body.customer_name) {
      payload.customerName = String(
        body.customerName ?? body.customer_name
      );
    }

    if (body.customerPhone || body.customer_phone) {
      payload.customerPhone = String(
        body.customerPhone ?? body.customer_phone
      );
    }

    if (body.customerEmail || body.customer_email) {
      payload.customerEmail = String(
        body.customerEmail ?? body.customer_email
      );
    }

    if (
      body.reservationDate ||
      body.reservation_date
    ) {
      payload.reservationDate = String(
        body.reservationDate ??
          body.reservation_date
      ).slice(0, 10);
    }

    if (body.saleDate || body.sale_date) {
      payload.saleDate = String(
        body.saleDate ?? body.sale_date
      ).slice(0, 10);
    }

    if (
      body.expectedDeliveryDate ||
      body.expected_delivery_date
    ) {
      payload.expectedDeliveryDate = String(
        body.expectedDeliveryDate ??
          body.expected_delivery_date
      ).slice(0, 10);
    }

    if (
      body.actualDeliveryDate ||
      body.actual_delivery_date
    ) {
      payload.actualDeliveryDate = String(
        body.actualDeliveryDate ??
          body.actual_delivery_date
      ).slice(0, 10);
    }

    if (body.notes) {
      payload.notes = String(body.notes);
    }

    payload.isFeatured = toBool(
      body.isFeatured ?? body.is_featured,
      false
    );

    payload.sortOrder =
      toNum(
        body.sortOrder ?? body.sort_order,
        0
      ) ?? 0;

    const u = await createUnit(payload);

    return NextResponse.json({
      ok: true as const,
      data: u,
    });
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
        status: 400,
      }
    );
  }
}

// تعديل وحدة موجودة
export async function PATCH(request: Request) {
  try {
    // 🔒 تحقق من الأدمن أولًا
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

    const { searchParams } = new URL(request.url);
    const paramId = searchParams.get("id");

    const body = await request.json();

    const id = paramId ?? String(body.id ?? "");

    if (!id) {
      return NextResponse.json(
        {
          ok: false as const,
          error: "id الوحدة مطلوب",
        },
        {
          status: 400,
        }
      );
    }

    const patch: any = {};

    const maybeSet = (key: string, v: any) => {
      if (v === undefined) return;
      patch[key] = v;
    };

    maybeSet(
      "templateId",
      body.templateId ?? body.template_id
        ? String(body.templateId ?? body.template_id)
        : undefined
    );

    maybeSet(
      "unitNumber",
      body.unitNumber ?? body.unit_number
        ? String(body.unitNumber ?? body.unit_number)
        : undefined
    );

    maybeSet(
      "buildingName",
      body.buildingName ?? body.building_name
        ? String(body.buildingName ?? body.building_name)
        : undefined
    );

    maybeSet(
      "floorNumber",
      toNum(body.floorNumber ?? body.floor_number)
    );

    maybeSet(
      "unitSequenceInFloor",
      toNum(
        body.unitSequenceInFloor ??
          body.unit_sequence_in_floor
      )
    );

    maybeSet(
      "status",
      validateStatus(body.status)
    );

    maybeSet(
      "listingPrice",
      toNum(
        body.listingPrice ??
          body.listing_price
      )
    );

    maybeSet(
      "currency",
      body.currency
        ? String(body.currency).toUpperCase()
        : undefined
    );

    maybeSet(
      "customerName",
      body.customerName ?? body.customer_name
        ? String(
            body.customerName ??
              body.customer_name
          )
        : undefined
    );

    maybeSet(
      "customerPhone",
      body.customerPhone ?? body.customer_phone
        ? String(
            body.customerPhone ??
              body.customer_phone
          )
        : undefined
    );

    maybeSet(
      "customerEmail",
      body.customerEmail ?? body.customer_email
        ? String(
            body.customerEmail ??
              body.customer_email
          )
        : undefined
    );

    maybeSet(
      "reservationDate",
      body.reservationDate ??
        body.reservation_date
        ? String(
            body.reservationDate ??
              body.reservation_date
          ).slice(0, 10)
        : undefined
    );

    maybeSet(
      "saleDate",
      body.saleDate ?? body.sale_date
        ? String(
            body.saleDate ??
              body.sale_date
          ).slice(0, 10)
        : undefined
    );

    maybeSet(
      "expectedDeliveryDate",
      body.expectedDeliveryDate ??
        body.expected_delivery_date
        ? String(
            body.expectedDeliveryDate ??
              body.expected_delivery_date
          ).slice(0, 10)
        : undefined
    );

    maybeSet(
      "actualDeliveryDate",
      body.actualDeliveryDate ??
        body.actual_delivery_date
        ? String(
            body.actualDeliveryDate ??
              body.actual_delivery_date
          ).slice(0, 10)
        : undefined
    );

    maybeSet(
      "notes",
      body.notes
        ? String(body.notes)
        : undefined
    );

    maybeSet(
      "isFeatured",
      body.isFeatured !== undefined ||
        body.is_featured !== undefined
        ? toBool(
            body.isFeatured ??
              body.is_featured,
            false
          )
        : undefined
    );

    maybeSet(
      "sortOrder",
      toNum(
        body.sortOrder ??
          body.sort_order
      )
    );

    const updated = await updateUnitById(
      id,
      patch
    );

    if (!updated) {
      return NextResponse.json(
        {
          ok: false as const,
          error:
            "فشل التعديل — الوحدة غير موجودة",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      ok: true as const,
      data: updated,
    });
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
        status: 400,
      }
    );
  }
}

// حذف وحدة
export async function DELETE(request: Request) {
  try {
    // 🔒 تحقق من الأدمن أولًا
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

    const { searchParams } = new URL(
      request.url
    );

    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        {
          ok: false as const,
          error: "id الوحدة مطلوب",
        },
        {
          status: 400,
        }
      );
    }

    const ok = await deleteUnitById(id);

    if (!ok) {
      return NextResponse.json(
        {
          ok: false as const,
          error: "فشل حذف الوحدة",
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json({
      ok: true as const,
    });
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