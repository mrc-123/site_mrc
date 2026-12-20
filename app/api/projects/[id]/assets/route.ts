import { NextResponse } from "next/server";
import { getAssetsByProjectId } from "@/lib/data/assetsSupabase";
import { isDisplayableAsset } from "@/lib/types/project";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;
    const group = new URL(_req.url, "http://x").searchParams.get("group");

    const assets = (await getAssetsByProjectId(id)).filter(isDisplayableAsset);
    let filtered = assets;
    if (group === "project") {
      filtered = assets.filter(
        (a) =>
          a.projectId &&
          !a.unitTemplateId &&
          !a.projectUnitId &&
          a.assetType !== "cover"
      );
    }

    return NextResponse.json({ ok: true, data: filtered }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e?.message ?? "تعذّر تحميل المرفقات." },
      { status: 500 }
    );
  }
}
