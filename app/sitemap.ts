/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MetadataRoute } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAllProjects } from "@/lib/data/projectsSupabase";

const SITE_URL = "https://masaken-rc.com.sa";

const toISODate = (ts?: number): string => {
  if (!ts) return new Date().toISOString().split("T")[0];
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().split("T")[0];
  return d.toISOString().split("T")[0];
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const now = new Date().toISOString().split("T")[0];

  entries.push({
    url: `${SITE_URL}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 1,
  });

  entries.push({
    url: `${SITE_URL}/projects`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.9,
  });

  entries.push({
    url: `${SITE_URL}/offers`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  });

  const staticPages: Array<{
    path: string;
    priority: number;
    changeFreq: MetadataRoute.Sitemap[number]["changeFrequency"];
  }> = [
    { path: "/about", priority: 0.7, changeFreq: "monthly" },
    { path: "/contact", priority: 0.7, changeFreq: "monthly" },
    { path: "/faq", priority: 0.7, changeFreq: "monthly" },
    { path: "/privacy", priority: 0.3, changeFreq: "yearly" },
    { path: "/terms", priority: 0.3, changeFreq: "yearly" },
  ];

  staticPages.forEach((p) => {
    entries.push({
      url: `${SITE_URL}${p.path}`,
      lastModified: now,
      changeFrequency: p.changeFreq,
      priority: p.priority,
    });
  });

  try {
    const projects = await getAllProjects();

    projects.forEach((p) => {
      entries.push({
        url: `${SITE_URL}/projects/${p.id}`,
        lastModified: toISODate(p.updatedAt ?? p.createdAt),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    });

    const supabase = createAdminClient();
    const { data: unitsData, error: unitsError } = await (supabase
      .from("project_units") as any)
      .select("id, created_at, updated_at")
      .order("created_at", { ascending: false });

    if (!unitsError && Array.isArray(unitsData)) {
      (unitsData as any[]).forEach((u) => {
        if (u.id !== null && u.id !== undefined) {
          const createdAt = u.created_at
            ? new Date(String(u.created_at)).getTime()
            : undefined;
          const updatedAt = u.updated_at
            ? new Date(String(u.updated_at)).getTime()
            : undefined;

          entries.push({
            url: `${SITE_URL}/units/${String(u.id)}`,
            lastModified: toISODate(updatedAt ?? createdAt),
            changeFrequency: "weekly",
            priority: 0.7,
          });
        }
      });
    }
  } catch {
    /* ignore db errors — static entries still valid */
  }

  return entries;
}
