/* eslint-disable @typescript-eslint/no-explicit-any */
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = "masakendata";
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/jpg",
]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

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
    default:
      return "img";
  }
};

const sanitizeId = (raw: string): string =>
  raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80) || "project";
export async function POST(request: Request) {
  try {
    // 🔒 لا نقرأ الملف ولا نستخدم Service Role قبل التحقق من الأدمن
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

    const formData = await request.formData();

    const file = formData.get("file") as File | null;
    const rawProjectId =
      (formData.get("projectId") as string | null) ?? "";

    const prevCoverPath =
      (formData.get("prevCoverPath") as string | null) ?? "";

    if (!file) {
      return NextResponse.json(
        {
          ok: false as const,
          error: "لم يتم إرسال أي ملف",
        },
        {
          status: 400,
        }
      );
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        {
          ok: false as const,
          error: "نوع الملف غير مسموح به — فقط JPG / PNG / WEBP / GIF",
        },
        {
          status: 400,
        }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        {
          ok: false as const,
          error: "حجم الملف يتجاوز 5 ميجابايت",
        },
        {
          status: 400,
        }
      );
    }

    const supabase = createAdminClient();

    const projectId = sanitizeId(
      rawProjectId || `temp_${crypto.randomUUID()}`
    );

    const ext = extOf(file.type);

    const fileName = `cover_${Date.now()}.${ext}`;

    const path = `projects/${projectId}/${fileName}`;

    const bytes = await file.arrayBuffer();

    const bucket = supabase.storage.from(BUCKET) as any;

    const { error: uploadError } = await bucket.upload(
      path,
      Buffer.from(bytes),
      {
        contentType: file.type,
        cacheControl: "public, max-age=31536000, immutable",
        upsert: true,
      }
    );

    if (uploadError) {
      return NextResponse.json(
        {
          ok: false as const,
          error: `فشل رفع الصورة: ${uploadError.message}`,
        },
        {
          status: 500,
        }
      );
    }

    // نحذف الصورة السابقة فقط إذا كانت فعلًا داخل مجلد projects
    if (
      prevCoverPath &&
      prevCoverPath.startsWith("projects/")
    ) {
      try {
        await bucket.remove([prevCoverPath]);
      } catch {
        // فشل حذف الصورة السابقة لا يفشل عملية الرفع
      }
    }

    const {
      data: { publicUrl },
    } = bucket.getPublicUrl(path);

    return NextResponse.json({
      ok: true as const,
      imageUrl: publicUrl,
      coverPath: path,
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
