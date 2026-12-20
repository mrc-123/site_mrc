import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ProjectUnitRecord } from "@/lib/types/project";
import { publishedPrices, type ContractsProject, type ContractsUnit, type PublicationSettings, type UnitPublications } from "@/lib/types/contracts-publication";

const table = "project_contracts_publication";
const sourceHost = "hwdkjorkyxpdvaktsuha.supabase.co";

type Row = { project_id: string; source_project_id: string; units: UnitPublications; revision: string };
type PublicationDatabase = { public: { Tables: { project_contracts_publication: {
  Row: Row; Insert: Row; Update: Partial<Row>; Relationships: [];
} }; Views: Record<never, never>; Functions: Record<never, never> } };
const publicationTable = () => (createAdminClient() as unknown as SupabaseClient<PublicationDatabase>).from(table);

export async function readContracts(): Promise<ContractsProject[]>;
export async function readContracts(projectId: string): Promise<ContractsUnit[]>;
export async function readContracts(projectId?: string) {
  const token = process.env.WEBSITE_CONTRACTS_READER_TOKEN;
  if (!token || token.length < 43) throw new Error("reader_not_configured");
  const url = new URL(`https://${sourceHost}/functions/v1/website-contracts-reader`);
  if (projectId) url.searchParams.set("project", projectId);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }, cache: "no-store", redirect: "error",
    signal: AbortSignal.timeout(5500),
  });
  if (!response.ok) throw new Error("contracts_read_failed");
  return response.json();
}

export async function getPublicationSettings(projectId: string, allowUninstalled = false): Promise<PublicationSettings | null> {
  const { data, error } = await publicationTable().select("source_project_id,units,revision")
    .eq("project_id", projectId).maybeSingle();
  if (allowUninstalled && !process.env.WEBSITE_CONTRACTS_READER_TOKEN && error?.code === "PGRST205") return null;
  if (error) throw new Error("publication_storage_unavailable");
  return data && { sourceProjectId: data.source_project_id, units: data.units, revision: data.revision };
}

export async function savePublicationSettings(projectId: string, sourceProjectId: string, units: UnitPublications, revision: string | null) {
  const db = publicationTable();
  const values = { source_project_id: sourceProjectId, units, revision: crypto.randomUUID() };
  const { data, error } = revision
    ? await db.update(values).eq("project_id", projectId).eq("revision", revision).select("revision").maybeSingle()
    : await db.insert({ project_id: projectId, ...values }).select("revision").single();
  if (error && error.code !== "23505") throw new Error("publication_storage_unavailable");
  return data?.revision ?? null;
}

export async function publicContractsInventory(projectId: string) {
  try {
    const settings = await getPublicationSettings(projectId, true);
    if (!settings) return null;
    if (!Object.values(settings.units).some((rule) => rule.show)) return new Map<string, number | undefined>();
    return publishedPrices(settings.units, await readContracts(settings.sourceProjectId));
  } catch {
    return new Map<string, number | undefined>();
  }
}

export function applyContractsInventory(unit: ProjectUnitRecord, inventory: Awaited<ReturnType<typeof publicContractsInventory>>): ProjectUnitRecord {
  if (!inventory) return unit;
  const price = inventory.get(String(unit.id));
  return {
    ...unit, status: inventory.has(String(unit.id)) ? "available" : "off_market",
    listingPrice: price, finalPrice: price, unitPrice: price, pricePerSqm: undefined, currency: "SAR",
  };
}
