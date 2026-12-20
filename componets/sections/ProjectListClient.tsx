"use client";

import { useMemo, useState } from "react";
import { ChevronDown, MapPin, Search, X } from "lucide-react";
import ProjectPreviewCard, { getProjectPhoto } from "@/componets/ui/ProjectPreviewCard";
import { getCommercialStatus, getConstructionStatus, getProjectCombinedStatusText, type ProjectRecord } from "@/lib/types/project";
import styles from "@/app/projects/projects.module.css";

const statuses = [
  ["all", "الكل"],
  ["for_sale", "مطروح للبيع"],
  ["in_progress", "قيد الإنشاء"],
  ["coming_soon", "قريبًا"],
  ["completed", "مكتمل"],
  ["sold_out", "مباع"],
] as const;
type FilterStatus = (typeof statuses)[number][0];

function normalize(value: string) {
  return value.normalize("NFKD").replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").toLowerCase().trim();
}

export default function ProjectListClient({ allProjects }: { allProjects: ProjectRecord[] }) {
  const [status, setStatus] = useState<FilterStatus>("all");
  const [location, setLocation] = useState("");
  const [query, setQuery] = useState("");
  const locations = useMemo(
    () => [...new Set(allProjects.map((project) => project.locationText?.trim()).filter(Boolean))],
    [allProjects],
  );

  function reset() {
    setStatus("all");
    setLocation("");
    setQuery("");
  }

  const filtered = useMemo(() => {
    const term = normalize(query);
    return allProjects.filter((project) => {
      const construction = getConstructionStatus(project);
      const commercial = getCommercialStatus(project);
      const matchesStatus = status === "all"
        || (status === "in_progress" && ["under_construction", "pre_construction"].includes(construction))
        || (status === "completed" && ["completed", "delivered"].includes(construction))
        || status === commercial;
      return matchesStatus && (!location || project.locationText?.trim() === location)
        && normalize(`${project.title} ${project.locationText ?? ""} ${project.projectNumber ?? ""}`).includes(term);
    }).sort((first, second) =>
      Number(Boolean(getProjectPhoto(second.coverImageUrl))) - Number(Boolean(getProjectPhoto(first.coverImageUrl))),
    );
  }, [allProjects, status, location, query]);
  const hasFilters = status !== "all" || location !== "" || query !== "";

  return (
    <>
      <div className={styles.filters}>
        <div className={styles.statuses} role="group" aria-label="حالة المشروع">
          {statuses.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)}>{label}</button>
          ))}
        </div>
        <div className={styles.fields} role="search" aria-label="البحث في المشاريع">
          <label className={styles.field}>
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">اسم المشروع أو الحي</span>
            <input type="search" placeholder="اسم المشروع أو الحي" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
          </label>
          <label className={`${styles.field} ${styles.location}`}>
            <MapPin size={17} aria-hidden="true" />
            <span className="sr-only">موقع المشروع</span>
            <select value={location} onChange={(event) => setLocation(event.currentTarget.value)}>
              <option value="">كل المواقع</option>
              {locations.map((item) => <option key={item}>{item}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>
        </div>
      </div>
      <div className={styles.results}>
        <p role="status">عرض <strong>{filtered.length}</strong> من {allProjects.length} مشروع</p>
        {hasFilters && <button type="button" onClick={reset}>مسح التصفية <X size={14} aria-hidden="true" /></button>}
      </div>
      {filtered.length ? (
        <div className={styles.grid}>
          {filtered.map((project) => <ProjectPreviewCard key={project.id} project={{
            id: String(project.id),
            title: project.title,
            location: project.locationText,
            cover: project.coverImageUrl,
            status: getProjectCombinedStatusText(project),
            floors: project.floorsCount,
            units: project.totalUnits,
            orientation: project.orientation,
          }} />)}
        </div>
      ) : (
        <div className={styles.empty}>
          <h2>{hasFilters ? "لا توجد مشاريع مطابقة" : "لا توجد مشاريع معروضة حاليًا"}</h2>
          {hasFilters && <button type="button" onClick={reset}>عرض كل المشاريع</button>}
        </div>
      )}
    </>
  );
}
