import type { MetadataRoute } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

const publicPaths = ["/", "/projects", "/offers", "/about", "/contact", "/faq", "/privacy", "/terms"];
const pageSize = 500;

type SitemapRecord = {
  id: number | string;
  project_id?: number | string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

async function getSitemapRecords(table: "projects" | "project_units"): Promise<SitemapRecord[]> {
  const supabase = createAdminClient();
  const columns = table === "projects" ? "id, created_at, updated_at" : "id, project_id, created_at, updated_at";
  const records: SitemapRecord[] = [];

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1)
      .overrideTypes<SitemapRecord[], { merge: false }>();
    if (error) throw new Error(`Could not load sitemap records for ${table}: ${error.message}`);

    records.push(...data);
    if (data.length < pageSize) return records;
  }
}

function pageEntry(path: string, record: SitemapRecord): MetadataRoute.Sitemap[number] {
  const modified = record.updated_at ?? record.created_at;
  const date = modified ? new Date(modified) : undefined;
  return {
    url: SITE_URL + path,
    lastModified: date && Number.isFinite(date.valueOf()) ? date : undefined,
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, units] = await Promise.all([
    getSitemapRecords("projects"),
    getSitemapRecords("project_units"),
  ]);
  const projectIds = new Set(projects.map(({ id }) => String(id)));

  return [
    ...publicPaths.map((path) => ({ url: SITE_URL + path })),
    ...projects.map((record) => pageEntry("/projects/" + encodeURIComponent(record.id), record)),
    ...units.filter(({ project_id }) => projectIds.has(String(project_id)))
      .map((record) => pageEntry("/units/" + encodeURIComponent(record.id), record)),
  ];
}
