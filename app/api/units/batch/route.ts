import { NextResponse } from "next/server";
import { z } from "zod";

import {
  initUnitsFromProject,
  bulkLinkUnitsToTemplate,
  bulkUnlinkUnits,
  bulkUpdateUnitsStatus,
} from "@/lib/data/unitsSupabase";
import { getProjectById } from "@/lib/data/projectsSupabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST = تهيئة أولية للوحدات حسب بيانات المشروع (الأرقام المتصلة عبر الأدوار)
export async function POST(req: Request) {
  try {
    const raw = await req.json();

    const schema = z.object({
      projectId: z.union([z.string(), z.number()]),
      buildingName: z.string().nullish(),
      prefix: z.string().nullish(),
      defaultStatus: z.string().nullish(),
      unitsPerFloorOverride: z.number().int().nullish(),
      floorsCountOverride: z.number().int().nullish(),
    });
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "بيانات غير صالحة: " + parsed.error.issues.map((i) => i.message).join(", "),
        },
        { status: 400 }
      );
    }

    const pidNum = Number(parsed.data.projectId);
    if (!pidNum || isNaN(pidNum)) {
      return NextResponse.json(
        { ok: false, error: "معرّف المشروع غير صالح." },
        { status: 400 }
      );
    }

    // جلب بيانات المشروع (لأخذ floorsCount × unitsPerFloor + Roof)
    const project = await getProjectById(parsed.data.projectId);
    if (!project) {
      return NextResponse.json(
        { ok: false, error: "لم يتم العثور على المشروع." },
        { status: 404 }
      );
    }

    const result = await initUnitsFromProject({
      projectId: parsed.data.projectId,
      buildingName: parsed.data.buildingName ?? undefined,
      prefix: parsed.data.prefix ?? undefined,
      defaultStatus:
        (parsed.data.defaultStatus as any) ?? ("available" as const),
      project: project as any,
      unitsPerFloorOverride: parsed.data.unitsPerFloorOverride ?? undefined,
      floorsCountOverride: parsed.data.floorsCountOverride ?? undefined,
    });

    return NextResponse.json({ ok: true, data: result });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "فشل تهيئة الوحدات.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

// PATCH = ربط أو فك ارتباط مجموعات من الوحدات (حسب mode)
export async function PATCH(req: Request) {
  try {
    const raw = await req.json();

    const schema = z.discriminatedUnion("mode", [
      z.object({
        mode: z.literal("link"),
        unitIds: z.array(z.union([z.string(), z.number()])).min(1, "الرجاء اختيار وحدات واحدة على الأقل."),
        templateId: z.union([z.string(), z.number()]),
        projectId: z.union([z.string(), z.number()]).nullish(),
      }),
      z.object({
        mode: z.literal("unlink"),
        unitIds: z.array(z.union([z.string(), z.number()])).min(1, "الرجاء اختيار وحدات."),
      }),
      z.object({
        mode: z.literal("status"),
        unitIds: z.array(z.union([z.string(), z.number()])).min(1, "الرجاء اختيار وحدات واحدة على الأقل."),
        newStatus: z.enum([
          "available",
          "reserved",
          "sold",
          "under_construction",
          "delivered",
          "rented",
          "off_market",
          "cancelled",
        ]),
      }),
    ]);

    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "بيانات غير صالحة: " + parsed.error.issues.map((i) => i.message).join(", "),
        },
        { status: 400 }
      );
    }

    let result: { updated: number };

    if (parsed.data.mode === "link") {
      result = await bulkLinkUnitsToTemplate({
        unitIds: parsed.data.unitIds,
        templateId: parsed.data.templateId,
        projectId: parsed.data.projectId ?? undefined,
      });
    } else if (parsed.data.mode === "status") {
      result = await bulkUpdateUnitsStatus({
        unitIds: parsed.data.unitIds,
        newStatus: parsed.data.newStatus,
      });
    } else {
      result = await bulkUnlinkUnits(parsed.data.unitIds);
    }

    return NextResponse.json({ ok: true, data: result });
  } catch (e) {
    const msg =
      e instanceof Error ? e.message : "فشل تنفـيذ العملية على الوحدات.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
