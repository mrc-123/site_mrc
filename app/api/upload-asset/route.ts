/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ProjectAssetType } from "@/lib/types/project";
import { ASSET_TYPE_OPTIONS } from "@/lib/types/project";
import { coverPathToPublicUrl } from "@/lib/data/projectsSupabase";
import { rowToAsset, upsertAssetByType, createAsset } from "@/lib/data/assetsSupabase";
import type { AssetInsert } from "@/lib/data/assetsSupabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = "masakendata";
const ALLOWED_IMAGES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/jpg",
  "image/svg+xml",
]);
const ALLOWED_FILES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);
const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB (يتوافق مع إعدادات الحاوية)

const extOf = (mimeType: string): string => {
  switch (mimeType) {
    case "image/jpeg":
    case "image/jpg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    case "image/svg+xml":
      return "svg";
    case "application/pdf":
      return "pdf";
    default:
      return "bin";
  }
};

const sanitizeId = (raw: string): string =>
  raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 60) || "unknown";

const isAssetType = (v: unknown): v is ProjectAssetType =>
  typeof v === "string" && ASSET_TYPE_OPTIONS.includes(v as any);

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const rawProjectId = (formData.get("projectId") as string | null) ?? "";
    const rawTemplateId = (formData.get("unitTemplateId") as string | null) ?? "";
    const rawUnitId = (formData.get("projectUnitId") as string | null) ?? "";
    const assetType = (formData.get("assetType") as string | null) ?? "misc";
    const title = (formData.get("title") as string | null) ?? undefined;
    const description =
      (formData.get("description") as string | null) ?? undefined;
    const prevStoragePath =
      (formData.get("prevStoragePath") as string | null) ?? "";
    const sortOrder = Number((formData.get("sortOrder") as string | null) ?? 0);
    const isPrimaryRaw =
      (formData.get("isPrimary") as string | null) ?? "false";
    const replaceExistingRaw =
      (formData.get("replaceExisting") as string | null) ?? "false";
    const replaceExisting =
      replaceExistingRaw === "true" ||
      replaceExistingRaw === "1" ||
      (typeof replaceExistingRaw === "boolean" && replaceExistingRaw);

    if (!file) {
      return NextResponse.json(
        { ok: false as const, error: "لم يتم إرسال أي ملف" },
        { status: 400 }
      );
    }

    // التحقق من أن الهدف واحد على الأقل (مشروع / نموذج / وحدة)
    if (!rawProjectId && !rawTemplateId && !rawUnitId) {
      return NextResponse.json(
        {
          ok: false as const,
          error:
            "يجب تحديد الهدف من الملف: projectId أو unitTemplateId أو projectUnitId",
        },
        { status: 400 }
      );
    }

    if (!isAssetType(assetType)) {
      return NextResponse.json(
        { ok: false as const, error: "نوع الأصل assetType غير صحيح" },
        { status: 400 }
      );
    }

    const mime = file.type || "application/octet-stream";
    const isImage = ALLOWED_IMAGES.has(mime);
    const isOther = ALLOWED_FILES.has(mime);
    if (!isImage && !isOther) {
      return NextResponse.json(
        {
          ok: false as const,
          error: `نوع الملف غير مسموح به (${mime}).`,
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { ok: false as const, error: "حجم الملف يتجاوز 50 ميجابايت" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // بناء المسار داخل الحاوية:
    // لو مرفوع لمشروع: projects/<projectId>/<type>/<timestamp>.<ext>
    // لو مرفوع لنموذج: templates/<templateId>/<type>/<timestamp>.<ext>
    // لو مرفوع لوحدة: units/<unitId>/<type>/<timestamp>.<ext>
    const ext = extOf(mime);
    const fileName = `${assetType}_${Date.now()}.${ext}`;
    let folder = "";
    const projectIdSafe = rawProjectId ? sanitizeId(rawProjectId) : "";
    const templateIdSafe = rawTemplateId ? sanitizeId(rawTemplateId) : "";
    const unitIdSafe = rawUnitId ? sanitizeId(rawUnitId) : "";

    if (unitIdSafe) {
      folder = `units/${unitIdSafe}`;
    } else if (templateIdSafe) {
      folder = `templates/${templateIdSafe}`;
    } else if (projectIdSafe) {
      folder = `projects/${projectIdSafe}`;
    } else {
      folder = `misc/${crypto.randomUUID()}`;
    }
    const storagePath = `${folder}/${assetType}/${fileName}`;

    // رفع الملف
    const bytes = await file.arrayBuffer();
    const bucket = supabase.storage.from(BUCKET) as any;
    const { error: uploadError } = await bucket.upload(
      storagePath,
      Buffer.from(bytes),
      {
        contentType: mime,
        cacheControl: "public, max-age=31536000, immutable",
        upsert: true,
      }
    );
    if (uploadError) {
      return NextResponse.json(
        {
          ok: false as const,
          error: `فشل رفع الملف: ${uploadError.message}`,
        },
        { status: 500 }
      );
    }

    // حذف الملف القديم لو طلب
    if (prevStoragePath) {
      try {
        await bucket.remove([prevStoragePath]);
      } catch {
        /* ignore */
      }
    }

    const publicUrl =
      coverPathToPublicUrl(storagePath) ??
      (supabase.storage.from(BUCKET) as any).getPublicUrl(storagePath).data
        .publicUrl;

    const isPrimary =
      isPrimaryRaw === "true" ||
      isPrimaryRaw === "1" ||
      (typeof isPrimaryRaw === "boolean" && isPrimaryRaw);

    const assetInsert: AssetInsert = {
      assetType: assetType as ProjectAssetType,
      storagePath,
      publicUrl,
      mimeType: mime,
      fileSizeBytes: file.size,
      sortOrder,
      isPrimary,
      title,
      description,
      projectId: rawProjectId ? String(rawProjectId) : undefined,
      unitTemplateId: rawTemplateId ? String(rawTemplateId) : undefined,
      projectUnitId: rawUnitId ? String(rawUnitId) : undefined,
     
    };

    let fullAsset;
    try {
      if (replaceExisting) {
        fullAsset = await upsertAssetByType(assetInsert, assetType as ProjectAssetType);
      } else {
        fullAsset = await createAsset(assetInsert);
      }
    } catch (insertErr: any) {
      try {
        await bucket.remove([storagePath]);
      } catch {
        /* ignore */
      }
      return NextResponse.json(
        {
          ok: false as const,
          error: `فشل حفظ الأصل فـي قاعدة البيانات: ${insertErr.message}`,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true as const,
      data: fullAsset,
      assetId: String(fullAsset?.id ?? ""),
      storagePath,
      publicUrl,
      mimeType: mime,
      fileSizeBytes: file.size,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 500 }
    );
  }
}

// DELETE endpoint: لحذف ملف ومعلوماته من قاعدة البيانات
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const assetId = searchParams.get("assetId");
    if (!assetId) {
      return NextResponse.json(
        { ok: false as const, error: "assetId مطلوب" },
        { status: 400 }
      );
    }
    const { deleteAssetById } = await import(
      "@/lib/data/assetsSupabase"
    );
    const ok = await deleteAssetById(assetId, { removeFromStorage: true });
    if (!ok) {
      return NextResponse.json(
        { ok: false as const, error: "فشل حذف الأصل" },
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
