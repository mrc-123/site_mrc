import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getProjectById } from "@/lib/data/projectsSupabase";
import { getUnitsByProjectId } from "@/lib/data/unitsSupabase";
import { getPublicationSettings, readContracts, savePublicationSettings } from "@/lib/data/contractsPublication";
import { isResale, matchingNumber, type UnitPublications } from "@/lib/types/contracts-publication";

type Context = { params: Promise<{ id: string }> };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function isPublisher() {
  const supabase = await createServerSupabaseClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return false;
  const allowedIds = process.env.CONTRACTS_PUBLICATION_ADMIN_IDS?.split(",").map((id) => id.trim()) ?? [];
  return user.app_metadata?.contracts_publisher === true || allowedIds.includes(user.id);
}

export async function GET(request: Request, { params }: Context) {
  try {
    if (!await isPublisher()) return reply({ error: "حسابك لا يملك صلاحية نشر وحدات العقود." }, 403);
    const { id } = await params;
    const project = await getProjectById(id);
    if (!project) return reply({ error: "مشروع الموقع غير موجود." }, 404);
    const [projects, settings, localUnits] = await Promise.all([readContracts(), getPublicationSettings(id), getUnitsByProjectId(id)]);
    const requested = new URL(request.url).searchParams.get("source");
    const suggestion = matchingNumber(projects, project.projectNumber)?.id ?? "";
    const selected = requested ?? settings?.sourceProjectId ?? suggestion;
    if (selected && !projects.some(({ id }) => id === selected)) {
      if (requested) return reply({ error: "المشروع المحدد غير موجود في نظام العقود." }, 400);
      return reply({ projects, units: [], localUnits: localUnits.map(({ id, unitNumber }) => ({ id, number: unitNumber })), settings, selected: "", suggestion });
    }
    const units = selected ? await readContracts(selected) : [];
    return reply({ projects, units, localUnits: localUnits.map(({ id, unitNumber }) => ({ id, number: unitNumber })), settings, selected, suggestion });
  } catch {
    return reply({ error: "تعذّرت قراءة إعدادات النشر أو بيانات العقود. تحقق من تهيئة الاتصال ثم أعد المحاولة." }, 503);
  }
}

export async function PUT(request: Request, { params }: Context) {
  try {
    if (!await isPublisher()) return reply({ error: "حسابك لا يملك صلاحية النشر." }, 403);
    if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "صيغة الطلب غير صالحة." }, 415);
    const { id } = await params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body.sourceProjectId !== "string" || !body.sourceProjectId ||
      (body.revision !== null && (typeof body.revision !== "string" || !/^[\da-f-]{36}$/i.test(body.revision))) ||
      !body.units || typeof body.units !== "object" || Array.isArray(body.units)) {
      return reply({ error: "إعدادات النشر غير صالحة." }, 400);
    }
    const entries = Object.entries(body.units);
    if (entries.length > 1000) return reply({ error: "عدد الوحدات يتجاوز الحد." }, 400);
    const [project, projects, local] = await Promise.all([getProjectById(id), readContracts(), getUnitsByProjectId(id)]);
    if (!project || !projects.some((source) => source.id === body.sourceProjectId)) return reply({ error: "أحد المشروعين غير موجود." }, 404);
    const remote = new Map((await readContracts(body.sourceProjectId)).map((unit) => [unit.id, unit]));
    const localIds = new Set(local.map((unit) => String(unit.id)));
    const used = new Set<string>();
    const units: UnitPublications = {};
    for (const [localId, value] of entries) {
      const rule = value as UnitPublications[string] | null;
      if (!rule || typeof rule.sourceId !== "string" || typeof rule.show !== "boolean" || typeof rule.showPrice !== "boolean" ||
        !localIds.has(localId) || used.has(rule.sourceId) || !remote.has(rule.sourceId)) {
        return reply({ error: "يوجد ربط غير صالح أو وحدة عقود مكررة." }, 400);
      }
      if (rule.show && !isResale(remote.get(rule.sourceId)!.status)) {
        return reply({ error: "تغيّرت حالة إحدى الوحدات. أعد الجلب قبل الحفظ." }, 409);
      }
      used.add(rule.sourceId);
      units[localId] = { sourceId: rule.sourceId, show: rule.show, showPrice: rule.show && rule.showPrice };
    }
    const revision = await savePublicationSettings(id, body.sourceProjectId, units, body.revision);
    if (!revision) return reply({ error: "حُفظت إعدادات أحدث في جلسة أخرى. أعد الجلب قبل الحفظ." }, 409);
    return reply({ revision });
  } catch {
    return reply({ error: "تعذّر حفظ إعدادات النشر. أعد المحاولة بعد التحقق من الاتصال." }, 503);
  }
}
