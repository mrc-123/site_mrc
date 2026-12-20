import { NextRequest, NextResponse } from "next/server";
import {
  updateOfferById,
  deleteOfferById,
  incrementOfferViews,
  incrementOfferClaims,
} from "@/lib/data/offersSupabase";
import type {
  OfferStatus,
  OfferType,
  PromotionalOfferRecord,
} from "@/lib/types/project";
import { OFFER_TYPE_LABELS } from "@/lib/types/project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VALID_STATUS: OfferStatus[] = ["draft", "active", "expired", "claimed"];
const VALID_TYPES: OfferType[] = [
  "price_discount",
  "financing",
  "cashback",
  "bundle",
  "free_service",
];

function parseNumber(
  v: unknown,
  min: number | null = 0,
  max: number | null = null,
  fallback = 0,
): number {
  if (v === null || v === undefined || v === "") return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  if (min !== null && n < min) return min;
  if (max !== null && n > max) return max;
  return n;
}

function parseDateStr(v: unknown): string | undefined {
  if (v === null || v === undefined || v === "") return undefined;
  const s = String(v).trim();
  if (!s) return undefined;
  try {
    const d = new Date(s);
    if (!Number.isFinite(d.getTime())) return undefined;
    return d.toISOString();
  } catch {
    return undefined;
  }
}

function parseTags(v: unknown): string[] | undefined {
  if (v === null || v === undefined || v === "") return undefined;
  if (Array.isArray(v)) {
    return v
      .map((x) => String(x).trim())
      .filter((s) => s.length > 0);
  }
  if (typeof v === "string") {
    return v
      .split(/[,،]/)
      .map((x) => x.trim())
      .filter(Boolean);
  }
  return undefined;
}

function getId(req: NextRequest): string | null {
  const { pathname } = new URL(req.url);
  const parts = pathname.split("/").filter(Boolean);
  // /api/offers/[id]
  const id = parts[parts.length - 1];
  if (!id) return null;
  if (id === "offers" || id === "increment") return null;
  return id;
}

function validatePatch(
  raw: unknown,
):
  | { ok: true; data: Partial<PromotionalOfferRecord> }
  | { ok: false; error: string; status?: number } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "البيانات غير صالحة", status: 400 };
  }
  const obj = raw as Record<string, unknown>;
  const data: Partial<PromotionalOfferRecord> = {};

  const map: Array<
    [keyof PromotionalOfferRecord, string | number | undefined | null, boolean?]
  > = [
    ["projectId", obj.projectId ?? (obj as any).project_id],
    ["unitTemplateId", obj.unitTemplateId ?? (obj as any).unit_template_id],
    ["projectUnitId", obj.projectUnitId ?? (obj as any).project_unit_id],
  ];
  for (const [k, v] of map) {
    if (v === undefined) continue;
    if (v === null || v === "") (data as any)[k] = undefined;
    else (data as any)[k] = String(v);
  }

  const strFields: Array<[keyof PromotionalOfferRecord, string | undefined]> = [
    ["title", obj.title !== undefined ? String(obj.title).trim() : undefined],
    ["slug", obj.slug !== undefined ? String(obj.slug).trim() : undefined],
    ["subtitle", obj.subtitle !== undefined ? String(obj.subtitle).trim() : undefined],
    [
      "shortDescription",
      (obj.shortDescription ?? (obj as any).short_description) !== undefined
        ? String(obj.shortDescription ?? (obj as any).short_description).trim()
        : undefined,
    ],
    [
      "description",
      obj.description !== undefined ? String(obj.description).trim() : undefined,
    ],
    [
      "financingBank",
      (obj.financingBank ?? (obj as any).financing_bank) !== undefined
        ? String(obj.financingBank ?? (obj as any).financing_bank).trim()
        : undefined,
    ],
    [
      "coverImageUrl",
      (obj.coverImageUrl ?? (obj as any).cover_image_url) !== undefined
        ? String(obj.coverImageUrl ?? (obj as any).cover_image_url).trim()
        : undefined,
    ],
    [
      "coverStoragePath",
      (obj.coverStoragePath ?? (obj as any).cover_storage_path) !== undefined
        ? String(obj.coverStoragePath ?? (obj as any).cover_storage_path).trim()
        : undefined,
    ],
    [
      "brochureUrl",
      (obj.brochureUrl ?? (obj as any).brochure_url) !== undefined
        ? String(obj.brochureUrl ?? (obj as any).brochure_url).trim()
        : undefined,
    ],
  ];
  for (const [k, v] of strFields) {
    if (v === undefined) continue;
    (data as any)[k] = v || undefined;
  }

  // الأسعار
  const num: Array<
    [keyof PromotionalOfferRecord, unknown, number | null, number | null, number | undefined]
  > = [
    ["originalPrice", obj.originalPrice ?? (obj as any).original_price, 0, null, undefined],
    ["offerPrice", obj.offerPrice ?? (obj as any).offer_price, 0, null, undefined],
    ["cashbackAmount", obj.cashbackAmount ?? (obj as any).cashback_amount, 0, null, undefined],
    ["monthlyInstallment", obj.monthlyInstallment ?? (obj as any).monthly_installment, 0, null, undefined],
    ["installmentMonths", obj.installmentMonths ?? (obj as any).installment_months, 0, 600, undefined],
    ["maxClaims", obj.maxClaims ?? (obj as any).max_claims, 0, null, undefined],
    ["sortOrder", obj.sortOrder ?? (obj as any).sort_order, 0, null, undefined],
  ];
  for (const [k, v, min, max] of num) {
    if (v === undefined) continue;
    if (v === null || v === "") {
      (data as any)[k] = undefined;
      continue;
    }
    (data as any)[k] = parseNumber(v, min, max);
  }

  if (
    "discountPercent" in obj ||
    "discount_percent" in obj
  ) {
    const v = (obj as any).discountPercent ?? (obj as any).discount_percent;
    if (v === null || v === undefined || v === "") data.discountPercent = undefined;
    else data.discountPercent = parseNumber(v, 0, 100);
  }
  if (
    "downPaymentPercent" in obj ||
    "down_payment_percent" in obj
  ) {
    const v = (obj as any).downPaymentPercent ?? (obj as any).down_payment_percent;
    if (v === null || v === undefined || v === "") data.downPaymentPercent = undefined;
    else data.downPaymentPercent = parseNumber(v, 0, 100);
  }

  if ("offerType" in obj || "offer_type" in obj) {
    const t = String((obj as any).offerType ?? (obj as any).offer_type ?? "").trim();
    if (t.length > 0) {
      if (!(VALID_TYPES as string[]).includes(t)) {
        return {
          ok: false,
          status: 400,
          error:
            "نوع العرض غير صالح. الأنواع المسموح بها: " +
            VALID_TYPES.map((t) => OFFER_TYPE_LABELS[t]).join("، "),
        };
      }
      data.offerType = t as OfferType;
    }
  }
  if ("status" in obj) {
    const s = String((obj as any).status ?? "").trim() as OfferStatus;
    if (s.length > 0) {
      if (!VALID_STATUS.includes(s)) {
        return {
          ok: false,
          status: 400,
          error: "الحالة غير صالحة: " + VALID_STATUS.join(" / "),
        };
      }
      data.status = s;
    }
  }
  if ("tags" in obj) {
    data.tags = parseTags((obj as any).tags);
  }
  if ("isFeatured" in obj || "is_featured" in obj) {
    data.isFeatured = Boolean((obj as any).isFeatured ?? (obj as any).is_featured);
  }

  if ("validFrom" in obj || "valid_from" in obj) {
    data.validFrom = parseDateStr(
      (obj as any).validFrom ?? (obj as any).valid_from,
    );
  }
  if ("validUntil" in obj || "valid_until" in obj) {
    data.validUntil = parseDateStr(
      (obj as any).validUntil ?? (obj as any).valid_until,
    );
  }

  if ("redirectUnitId" in obj || "redirect_unit_id" in obj) {
    const id1 = (obj as any).redirectUnitId ?? (obj as any).redirect_unit_id;
    if (id1 === null || id1 === undefined || id1 === "")
      data.redirectUnitId = undefined;
    else data.redirectUnitId = String(id1);
  }
  if ("redirectProjectId" in obj || "redirect_project_id" in obj) {
    const id1 = (obj as any).redirectProjectId ?? (obj as any).redirect_project_id;
    if (id1 === null || id1 === undefined || id1 === "")
      data.redirectProjectId = undefined;
    else data.redirectProjectId = String(id1);
  }
  if ("externalUrl" in obj || "external_url" in obj) {
    const s = String((obj as any).externalUrl ?? (obj as any).external_url ?? "").trim();
    if (s && !/^https?:\/\//i.test(s)) {
      return {
        ok: false,
        status: 400,
        error: "الرابط الخارجي يجب أن يبدأ بـ http:// أو https://",
      };
    }
    data.externalUrl = s || undefined;
  }

  const orig = data.originalPrice;
  const off = data.offerPrice;
  if (
    typeof orig === "number" &&
    typeof off === "number" &&
    typeof orig !== "undefined" &&
    typeof off !== "undefined" &&
    off > orig
  ) {
    return {
      ok: false,
      status: 400,
      error: "سعر العرض الحالي لا يمكن أن يكون أكبر من السعر الأصلي",
    };
  }

  return { ok: true, data };
}

// ============ PATCH — تعديل عرض حسب ID ============
export async function PATCH(req: NextRequest) {
  const id = getId(req);
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "معرّف العرض مطلوب" },
      { status: 400 },
    );
  }
  try {
    const raw = await req.json().catch(() => null);
    const parsed = validatePatch(raw);
    if (!parsed.ok) {
      return NextResponse.json(
        { ok: false, error: parsed.error },
        { status: parsed.status ?? 400 },
      );
    }
    const saved = await updateOfferById(id, parsed.data);
    if (!saved) {
      return NextResponse.json(
        { ok: false, error: "العرض غير موجود" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, offer: saved });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false, error: msg },
      { status: 500 },
    );
  }
}

// ============ DELETE — حذف عرض حسب ID ============
export async function DELETE(req: NextRequest) {
  const id = getId(req);
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "معرّف العرض مطلوب" },
      { status: 400 },
    );
  }
  try {
    await deleteOfferById(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false, error: msg },
      { status: 500 },
    );
  }
}

// ============ POST /api/offers/[id]/increment?action=views|claims (optional route) ============
// ملاحظة: نعالجه هنا لإن route segment [id]/increment يمر عبر هذا الملف إذا استدعينا POST لهذا المسار
// ببساطة: نتحقق من نهاية pathname قبل الاستدعاء
// (لاحظ: Next يوزع route.ts على المسار الأقرب، لهذا نضع endpoint زائد [id]/increment داخل ملف منفصل)
// — هذه الدالة موجودة هنا للتوثيق فقط؛ التنفـيذ الفعلي فـي ملف /[id]/increment/route.ts
export async function POST(req: NextRequest) {
  const { pathname, searchParams } = new URL(req.url);
  const id = getId(req);
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "معرّف العرض مطلوب" },
      { status: 400 },
    );
  }
  const action =
    searchParams.get("action") ||
    (pathname.endsWith("/views")
      ? "views"
      : pathname.endsWith("/claims")
        ? "claims"
        : "");
  try {
    const amount = parseNumber(searchParams.get("amount"), 1, 100, 1);
    if (action === "views") {
      await incrementOfferViews(id, amount);
      return NextResponse.json({ ok: true });
    }
    if (action === "claims") {
      await incrementOfferClaims(id, amount);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json(
      {
        ok: false,
        error:
          "الإجراء غير صالح. الأنواع المدعومة: ?action=views أو ?action=claims",
      },
      { status: 400 },
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false, error: msg },
      { status: 500 },
    );
  }
}
