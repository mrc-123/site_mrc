/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { bulkGenerateUnits } from "@/lib/data/unitsSupabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const projectId = String(body.projectId ?? body.project_id ?? "").trim();
    const templateId = String(body.templateId ?? body.template_id ?? "").trim();
    if (!projectId || !templateId) {
      return NextResponse.json(
        {
          ok: false as const,
          error: "projectId و templateId حقول إلزامية للتوليد بالجملة.",
        },
        { status: 400 }
      );
    }

    const prefix = String(body.prefix ?? "").trim();
    const buildingName =
      body.buildingName || body.building_name
        ? String(body.buildingName ?? body.building_name).trim()
        : undefined;

    const toNum = (v: any) => {
      const n = Number(v);
      if (!Number.isFinite(n)) return undefined;
      return Math.trunc(n);
    };

    const startFloor = toNum(body.startFloor);
    const endFloor = toNum(body.endFloor);
    const unitsPerFloor = toNum(body.unitsPerFloor);
    if (
      startFloor === undefined ||
      endFloor === undefined ||
      unitsPerFloor === undefined ||
      unitsPerFloor < 1
    ) {
      return NextResponse.json(
        {
          ok: false as const,
          error:
            "startFloor و endFloor و unitsPerFloor (عدد صحيح > 0) حقول إلزامية.",
        },
        { status: 400 }
      );
    }

    const defaultStatus = (body.defaultStatus ?? "available") as any;
    const defaultPrice = toNum(body.defaultPrice) as any;
    const unitStartIndex = toNum(body.unitStartIndex) ?? 1;
    const includeFloorInNumber =
      body.includeFloorInNumber === undefined
        ? true
        : String(body.includeFloorInNumber).toLowerCase() === "true" ||
          body.includeFloorInNumber === 1 ||
          body.includeFloorInNumber === "1";

    const res = await bulkGenerateUnits({
      projectId,
      templateId,
      prefix,
      buildingName,
      startFloor,
      endFloor,
      unitsPerFloor,
      defaultStatus,
      defaultPrice,
      unitStartIndex,
      includeFloorInNumber,
    });
    return NextResponse.json({ ok: true as const, data: res });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json(
      { ok: false as const, error: msg },
      { status: 400 }
    );
  }
}
