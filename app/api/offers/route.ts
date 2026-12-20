import { NextRequest, NextResponse } from "next/server";
import {
  getAllOffers,
  createOffer,
  updateOfferById,
  deleteOfferById,
  incrementOfferClaims,
  incrementOfferViews,
} from "@/lib/data/offersSupabase";
import type {
  PromotionalOfferRecord,
  OfferStatus,
  OfferType,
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

type ParsedPayload = Partial<PromotionalOfferRecord>;

function parseNumber(
  v: unknown,
  min = 0,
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
  // يدعم ISO أو YYYY-MM-DD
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

function validatePayload(
  raw: unknown,
  mode: "create" | "update",
):
  | { ok: true; data: ParsedPayload }
  | { ok: false; error: string; status?: number } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "البيانات غير صالحة", status: 400 };
  }
  const obj = raw as Record<string, unknown>;

  const data: ParsedPayload = {};

  // العلاقات
  if (
    "projectId" in obj ||
    "project_id" in obj ||
    "unitTemplateId" in obj ||
    "unit_template_id" in obj ||
    "projectUnitId" in obj ||
    "project_unit_id" in obj
  ) {
    const map: Array<[keyof PromotionalOfferRecord, string | number | undefined]> = [
      ["projectId", obj.projectId ?? obj.project_id as any],
      ["unitTemplateId", obj.unitTemplateId ?? obj.unit_template_id as any],
      ["projectUnitId", obj.projectUnitId ?? obj.project_unit_id as any],
    ];
    for (const [k, v] of map) {
      if (v === undefined) continue;
      if (v === null || v === "") {
        (data as any)[k] = undefined;
      } else {
        (data as any)[k] = String(v);
      }
    }
  }

  // النصوص
  if ("title" in obj) {
    const title = String(obj.title ?? "").trim();
    if (mode === "create" && title.length === 0)
      return { ok: false, error: "اسم العرض مطلوب", status: 400 };
    if (title.length > 0) data.title = title;
  }
  if ("slug" in obj) {
    const s = String(obj.slug ?? "").trim();
    data.slug = s || undefined;
  }
  if ("subtitle" in obj) {
    const s = String(obj.subtitle ?? "").trim();
    data.subtitle = s || undefined;
  }
  if ("shortDescription" in obj || "short_description" in obj) {
    const s = String(obj.shortDescription ?? obj.short_description ?? "").trim();
    data.shortDescription = s || undefined;
  }
  if ("description" in obj) {
    const s = String(obj.description ?? "").trim();
    data.description = s || undefined;
  }

  // الأسعار
  if ("originalPrice" in obj || "original_price" in obj) {
    data.originalPrice = parseNumber(
      obj.originalPrice ?? obj.original_price,
      0,
      null,
      0,
    );
  }
  if ("offerPrice" in obj || "offer_price" in obj) {
    data.offerPrice = parseNumber(
      obj.offerPrice ?? obj.offer_price,
      0,
      null,
      0,
    );
  }

  if (
    mode === "create" &&
    (data.originalPrice === undefined || data.offerPrice === undefined)
  ) {
    // لا نُجبرها، نُرجّحها بالصفر
  }

  if (
    "discountPercent" in obj ||
    "discount_percent" in obj ||
    obj.discountPercent !== undefined ||
    obj.discount_percent !== undefined
  ) {
    const v = obj.discountPercent ?? obj.discount_percent;
    if (v === null || v === undefined || v === "") {
      data.discountPercent = undefined;
    } else {
      data.discountPercent = parseNumber(v, 0, 100, 0);
    }
  }

  if ("cashbackAmount" in obj || "cashback_amount" in obj) {
    const v = obj.cashbackAmount ?? obj.cashback_amount;
    if (v === null || v === undefined || v === "")
      data.cashbackAmount = undefined;
    else data.cashbackAmount = parseNumber(v, 0);
  }

  // التمويل
  if ("monthlyInstallment" in obj || "monthly_installment" in obj) {
    const v = obj.monthlyInstallment ?? obj.monthly_installment;
    if (v === null || v === undefined || v === "")
      data.monthlyInstallment = undefined;
    else data.monthlyInstallment = parseNumber(v, 0);
  }
  if ("installmentMonths" in obj || "installment_months" in obj) {
    const v = obj.installmentMonths ?? obj.installment_months;
    if (v === null || v === undefined || v === "")
      data.installmentMonths = undefined;
    else data.installmentMonths = parseNumber(v, 0, 600, 0);
  }
  if ("downPaymentPercent" in obj || "down_payment_percent" in obj) {
    const v = obj.downPaymentPercent ?? obj.down_payment_percent;
    if (v === null || v === undefined || v === "")
      data.downPaymentPercent = undefined;
    else data.downPaymentPercent = parseNumber(v, 0, 100, 0);
  }
  if ("financingBank" in obj || "financing_bank" in obj) {
    const s = String(obj.financingBank ?? obj.financing_bank ?? "").trim();
    data.financingBank = s || undefined;
  }

  // الملفات والصور
  if ("coverImageUrl" in obj || "cover_image_url" in obj) {
    const s = String(obj.coverImageUrl ?? obj.cover_image_url ?? "").trim();
    data.coverImageUrl = s || undefined;
  }
  if ("coverStoragePath" in obj || "cover_storage_path" in obj) {
    const s = String(obj.coverStoragePath ?? obj.cover_storage_path ?? "").trim();
    data.coverStoragePath = s || undefined;
  }
  if ("brochureUrl" in obj || "brochure_url" in obj) {
    const s = String(obj.brochureUrl ?? obj.brochure_url ?? "").trim();
    data.brochureUrl = s || undefined;
  }

  // النوع والوسوم
  if ("offerType" in obj || "offer_type" in obj) {
    const t = String(obj.offerType ?? obj.offer_type ?? "").trim();
    if (t.length > 0 && !(VALID_TYPES as string[]).includes(t)) {
      return {
        ok: false,
        error:
          "نوع العرض غير صالح. الأنواع المسموح بها: " +
          VALID_TYPES.map((t) => OFFER_TYPE_LABELS[t]).join("، "),
        status: 400,
      };
    }
    if (t.length > 0) data.offerType = t as OfferType;
  }
  if ("tags" in obj) {
    data.tags = parseTags(obj.tags);
  }

  // المفتاحيات
  if ("isFeatured" in obj || "is_featured" in obj) {
    const v = obj.isFeatured ?? obj.is_featured;
    data.isFeatured = Boolean(v);
  }
  if ("status" in obj) {
    const s = String(obj.status ?? "").trim() as OfferStatus;
    if (s.length > 0 && !VALID_STATUS.includes(s)) {
      return {
        ok: false,
        error: "الحالة غير صالحة: " + VALID_STATUS.join(" / "),
        status: 400,
      };
    }
    if (s.length > 0) data.status = s;
  }

  // التواريخ
  if ("validFrom" in obj || "valid_from" in obj) {
    data.validFrom = parseDateStr(obj.validFrom ?? obj.valid_from);
  }
  if ("validUntil" in obj || "valid_until" in obj) {
    data.validUntil = parseDateStr(obj.validUntil ?? obj.valid_until);
  }

  // إعادة التوجيه
  if (
    "redirectUnitId" in obj ||
    "redirect_project_id" in obj ||
    "redirect_unit_id" in obj
  ) {
    const id1 = obj.redirectUnitId ?? obj.redirect_unit_id;
    if (id1 === null || id1 === undefined || id1 === "")
      data.redirectUnitId = undefined;
    else data.redirectUnitId = String(id1);
  }
  if ("redirectProjectId" in obj || "redirect_project_id" in obj) {
    const id1 = obj.redirectProjectId ?? obj.redirect_project_id;
    if (id1 === null || id1 === undefined || id1 === "")
      data.redirectProjectId = undefined;
    else data.redirectProjectId = String(id1);
  }
  if ("externalUrl" in obj || "external_url" in obj) {
    const s = String(obj.externalUrl ?? obj.external_url ?? "").trim();
    if (s && !/^https?:\/\//i.test(s)) {
      return {
        ok: false,
        error: "الرابط الخارجي يجب أن يبدأ بـ http:// أو https://",
        status: 400,
      };
    }
    data.externalUrl = s || undefined;
  }

  // حدود + ترتيب
  if ("maxClaims" in obj || "max_claims" in obj) {
    const v = obj.maxClaims ?? obj.max_claims;
    if (v === null || v === undefined || v === "") data.maxClaims = undefined;
    else data.maxClaims = parseNumber(v, 0);
  }
  if ("sortOrder" in obj || "sort_order" in obj) {
    data.sortOrder = parseNumber(obj.sortOrder ?? obj.sort_order, 0);
  }

  // التحقق من أن offer_price ≤ original_price
  const orig = data.originalPrice;
  const off = data.offerPrice;
  if (
    typeof orig === "number" &&
    typeof off === "number" &&
    off > orig
  ) {
    return {
      ok: false,
      error: "سعر العرض الحالي لا يمكن أن يكون أكبر من السعر الأصلي",
      status: 400,
    };
  }

  return { ok: true, data };
}

// =================  GET — عرض القائمة (للادارة) =================
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId") || searchParams.get("project_id") || undefined;

    const offers = await getAllOffers({ projectId });
    return NextResponse.json({ ok: true, offers });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false, error: msg },
      { status: 500 },
    );
  }
}

// =================  POST — إنشاء عرض جديد =================
export async function POST(req: NextRequest) {
  try {
    const raw = await req.json().catch(() => null);
    const parsed = validatePayload(raw, "create");
    if (!parsed.ok) {
      return NextResponse.json(
        { ok: false, error: parsed.error },
        { status: parsed.status ?? 400 },
      );
    }
    const saved = await createOffer(parsed.data);
    return NextResponse.json({ ok: true, offer: saved });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false, error: msg },
      { status: 500 },
    );
  }
}
