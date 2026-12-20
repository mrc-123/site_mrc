/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import type {
  PromotionalOfferRecord,
  OfferStatus,
} from "@/lib/types/project";

const TABLE = "promotional_offers";

type DbRow = Record<string, any>;

// ============================================================
// Payload → DB Row (inserts/updates)
// ============================================================
function payloadToDb(p: Partial<PromotionalOfferRecord>): Record<string, any> {
  const out: Record<string, any> = {};
  if (p.projectId !== undefined)
    out.project_id = p.projectId ? Number(p.projectId) : null;
  if (p.unitTemplateId !== undefined)
    out.unit_template_id = p.unitTemplateId
      ? Number(p.unitTemplateId)
      : null;
  if (p.projectUnitId !== undefined)
    out.project_unit_id = p.projectUnitId ? Number(p.projectUnitId) : null;
  if (p.title !== undefined) out.title = p.title;
  if (p.slug !== undefined) out.slug = p.slug || null;
  if (p.subtitle !== undefined) out.subtitle = p.subtitle || null;
  if (p.shortDescription !== undefined)
    out.short_description = p.shortDescription || null;
  if (p.description !== undefined) out.description = p.description || null;
  if (p.originalPrice !== undefined)
    out.original_price = Math.max(0, Number(p.originalPrice) || 0);
  if (p.offerPrice !== undefined)
    out.offer_price = Math.max(0, Number(p.offerPrice) || 0);
  if (p.discountPercent !== undefined) {
    const n = Number(p.discountPercent);
    out.discount_percent = Number.isFinite(n)
      ? Math.max(0, Math.min(100, n))
      : null;
  }
  if (p.cashbackAmount !== undefined) {
    const n = Number(p.cashbackAmount);
    out.cashback_amount = Number.isFinite(n) && n >= 0 ? n : null;
  }
  if (p.monthlyInstallment !== undefined) {
    const n = Number(p.monthlyInstallment);
    out.monthly_installment = Number.isFinite(n) && n >= 0 ? n : null;
  }
  if (p.installmentMonths !== undefined) {
    const n = Number(p.installmentMonths);
    out.installment_months = Number.isFinite(n) && n >= 0 ? n : null;
  }
  if (p.downPaymentPercent !== undefined) {
    const n = Number(p.downPaymentPercent);
    out.down_payment_percent =
      Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : null;
  }
  if (p.financingBank !== undefined) out.financing_bank = p.financingBank || null;
  if (p.coverImageUrl !== undefined) out.cover_image_url = p.coverImageUrl || null;
  if (p.coverStoragePath !== undefined)
    out.cover_storage_path = p.coverStoragePath || null;
  if (p.brochureUrl !== undefined) out.brochure_url = p.brochureUrl || null;
  if (p.offerType !== undefined) out.offer_type = p.offerType || "price_discount";
  if (p.tags !== undefined) {
    if (!Array.isArray(p.tags) || p.tags.length === 0) out.tags = null;
    else out.tags = [...new Set(p.tags.map((t) => String(t).trim()).filter(Boolean))];
  }
  if (p.isFeatured !== undefined) out.is_featured = Boolean(p.isFeatured);
  if (p.validFrom !== undefined)
    out.valid_from = p.validFrom ? new Date(p.validFrom).toISOString() : null;
  if (p.validUntil !== undefined)
    out.valid_until = p.validUntil ? new Date(p.validUntil).toISOString() : null;
  if (p.status !== undefined) out.status = p.status;
  if (p.redirectUnitId !== undefined)
    out.redirect_unit_id = p.redirectUnitId ? Number(p.redirectUnitId) : null;
  if (p.redirectProjectId !== undefined)
    out.redirect_project_id = p.redirectProjectId
      ? Number(p.redirectProjectId)
      : null;
  if (p.externalUrl !== undefined) out.external_url = p.externalUrl || null;
  if (p.maxClaims !== undefined) {
    const n = Number(p.maxClaims);
    out.max_claims = Number.isFinite(n) && n > 0 ? n : null;
  }
  if (p.sortOrder !== undefined)
    out.sort_order = Math.max(0, Math.floor(Number(p.sortOrder) || 0));
  return out;
}

const rowToOffer = (row: DbRow): PromotionalOfferRecord => ({
  id: String(row.id),
  projectId: row.project_id ? String(row.project_id) : undefined,
  unitTemplateId: row.unit_template_id
    ? String(row.unit_template_id)
    : undefined,
  projectUnitId: row.project_unit_id ? String(row.project_unit_id) : undefined,

  title: row.title ?? "",
  slug: row.slug ?? undefined,
  subtitle: row.subtitle ?? undefined,
  shortDescription: row.short_description ?? undefined,
  description: row.description ?? undefined,

  originalPrice: Number(row.original_price ?? 0),
  offerPrice: Number(row.offer_price ?? 0),
  discountPercent:
    row.discount_percent !== null && row.discount_percent !== undefined
      ? Number(row.discount_percent)
      : undefined,
  cashbackAmount:
    row.cashback_amount !== null && row.cashback_amount !== undefined
      ? Number(row.cashback_amount)
      : undefined,

  monthlyInstallment:
    row.monthly_installment !== null && row.monthly_installment !== undefined
      ? Number(row.monthly_installment)
      : undefined,
  installmentMonths:
    row.installment_months !== null && row.installment_months !== undefined
      ? Number(row.installment_months)
      : undefined,
  downPaymentPercent:
    row.down_payment_percent !== null &&
    row.down_payment_percent !== undefined
      ? Number(row.down_payment_percent)
      : undefined,
  financingBank: row.financing_bank ?? undefined,

  coverImageUrl: row.cover_image_url ?? undefined,
  coverStoragePath: row.cover_storage_path ?? undefined,
  brochureUrl: row.brochure_url ?? undefined,

  offerType: row.offer_type ?? "price_discount",
  tags: Array.isArray(row.tags) ? row.tags : [],
  isFeatured: !!row.is_featured,

  validFrom: row.valid_from ? new Date(row.valid_from).toISOString() : undefined,
  validUntil: row.valid_until
    ? new Date(row.valid_until).toISOString()
    : undefined,

  status: (row.status as OfferStatus) ?? "draft",
  redirectUnitId: row.redirect_unit_id
    ? String(row.redirect_unit_id)
    : undefined,
  redirectProjectId: row.redirect_project_id
    ? String(row.redirect_project_id)
    : undefined,
  externalUrl: row.external_url ?? undefined,

  viewsCount: Number(row.views_count ?? 0),
  claimsCount: Number(row.claims_count ?? 0),
  maxClaims:
    row.max_claims !== null && row.max_claims !== undefined
      ? Number(row.max_claims)
      : undefined,

  sortOrder: Number(row.sort_order ?? 0),
  createdAt: row.created_at ? new Date(row.created_at).getTime() : undefined,
  updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : undefined,
});

export async function getAllActiveOffers(): Promise<PromotionalOfferRecord[]> {
  try {
    const sb = await createAdminClient();
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .eq("status", "active")
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[offersSupabase] getAllActiveOffers error:", error);
      return [];
    }
    return (data ?? []).map(rowToOffer);
  } catch (e) {
    console.error("[offersSupabase] getAllActiveOffers failed:", e);
    return [];
  }
}

export async function getFeaturedOffers(
  limit = 8,
): Promise<PromotionalOfferRecord[]> {
  try {
    const sb = await createAdminClient();
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .eq("status", "active")
      .eq("is_featured", true)
      .order("sort_order", { ascending: true })
      .limit(limit);

    if (error) {
      console.error("[offersSupabase] getFeaturedOffers error:", error);
      return [];
    }
    return (data ?? []).map(rowToOffer);
  } catch (e) {
    console.error("[offersSupabase] getFeaturedOffers failed:", e);
    return [];
  }
}

// ============================================================
// CRUD (للادارة فـي لوحة التحكم)
// ============================================================
export async function getAllOffers({
  projectId,
}: { projectId?: string } = {}): Promise<PromotionalOfferRecord[]> {
  try {
    const sb = await createAdminClient();
    let q = sb.from(TABLE).select("*") as any;
    if (projectId) q = q.eq("project_id", Number(projectId));
    q = q.order("is_featured", { ascending: false });
    q = q.order("sort_order", { ascending: true });
    q = q.order("created_at", { ascending: false });
    const { data, error } = await q;
    if (error) {
      console.error("[offersSupabase] getAllOffers error:", error);
      return [];
    }
    return (data ?? []).map(rowToOffer);
  } catch (e) {
    console.error("[offersSupabase] getAllOffers failed:", e);
    return [];
  }
}

export async function createOffer(
  dataIn: Partial<PromotionalOfferRecord>,
): Promise<PromotionalOfferRecord> {
  const sb = await createAdminClient();
  const payload = payloadToDb(dataIn);

  // احسب نسبة الخصم تلقائياً إن لم تُدخل
  if (
    payload.discount_percent === null ||
    payload.discount_percent === undefined
  ) {
    const orig = Number(payload.original_price) || 0;
    const off = Number(payload.offer_price) || 0;
    if (orig > 0 && off >= 0 && off < orig) {
      payload.discount_percent = Math.round(((orig - off) / orig) * 100);
    }
  }

  const table = sb.from(TABLE) as any;
  const { data, error } = await table
    .insert(payload)
    .select()
    .limit(1)
    .single();

  if (error) throw new Error(`Supabase createOffer: ${error.message}`);
  return rowToOffer(data as DbRow);
}

export async function updateOfferById(
  id: string | number,
  patch: Partial<PromotionalOfferRecord>,
): Promise<PromotionalOfferRecord | null> {
  const sb = await createAdminClient();
  const payload = payloadToDb(patch);

  // احسب نسبة الخصم تلقائياً إن لم تُدخل وتغير الأسعار
  if (
    (payload.original_price !== undefined ||
      payload.offer_price !== undefined) &&
    (payload.discount_percent === null ||
      payload.discount_percent === undefined)
  ) {
    // إذا لم نأخذ orig/offer من الـ payload، فلن نقوم بحسابها تلقائياً
    const orig = Number(payload.original_price);
    const off = Number(payload.offer_price);
    if (Number.isFinite(orig) && Number.isFinite(off) && orig > 0 && off < orig) {
      payload.discount_percent = Math.round(((orig - off) / orig) * 100);
    }
  }

  const table = sb.from(TABLE) as any;
  const { data, error } = await table
    .update(payload)
    .eq("id", id)
    .select()
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(`Supabase updateOfferById: ${error.message}`);
  if (!data) return null;
  return rowToOffer(data as DbRow);
}

export async function deleteOfferById(
  id: string | number,
): Promise<boolean> {
  const sb = await createAdminClient();

  // حذف صورة الغلاف من storage إن وجدت
  try {
    const { data } = await (sb.from(TABLE) as any)
      .select("cover_storage_path")
      .eq("id", id)
      .maybeSingle();
    const storagePath = (data as { cover_storage_path?: string | null } | null)
      ?.cover_storage_path;
    if (storagePath) {
      try {
        const bucket = sb.storage.from("masakendata") as any;
        await bucket.remove([storagePath]);
      } catch {
        /* ignore remove errors */
      }
    }
  } catch {
    /* ignore */
  }

  const { error } = await (sb.from(TABLE) as any).delete().eq("id", id);
  if (error) throw new Error(`Supabase deleteOfferById: ${error.message}`);
  return true;
}

// ============================================================
// عدادات المشاهدات والحجوزات (تُستدعى من الـ API أو من صفحة العرض)
// ============================================================
export async function incrementOfferViews(
  id: string | number,
  amount = 1,
): Promise<void> {
  try {
    const sb = await createAdminClient();
    const { error } = await (sb.rpc as any)(
      "increment_offer_views",
      {
        offer_id: Number(id),
        inc_amount: Number(amount) || 1,
      },
    );
    if (!error) return;
    // RPC غير موجود؟ استخدم UPDATE مباشرة
    const { error: e2 } = await (sb.from(TABLE) as any)
      .update({ views_count: (sb as any).raw(`views_count + ${amount}`) })
      .eq("id", id);
    if (e2) console.error("[offersSupabase] incrementOfferViews failed:", e2);
  } catch (e) {
    console.error("[offersSupabase] incrementOfferViews exception:", e);
  }
}

export async function incrementOfferClaims(
  id: string | number,
  amount = 1,
): Promise<void> {
  try {
    const sb = await createAdminClient();
    const { error } = await (sb.from(TABLE) as any)
      .update({ claims_count: (sb as any).raw(`claims_count + ${amount}`) })
      .eq("id", id);
    if (error)
      console.error("[offersSupabase] incrementOfferClaims failed:", error);
  } catch (e) {
    console.error("[offersSupabase] incrementOfferClaims exception:", e);
  }
}
