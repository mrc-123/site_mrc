"use client";

import { useState } from "react";
import { LayoutGrid } from "lucide-react";

type ProjectsFiltersProps = {
  statuses: string[];
  cities: string[];
  totalCount: number;
};

export default function ProjectsFilters({
  statuses,
  cities,
  totalCount,
}: ProjectsFiltersProps) {
  const [activeStatus, setActiveStatus] = useState(statuses[0] ?? "الكل");
  const [activeCity, setActiveCity] = useState(cities[0] ?? "الكل");

  return (
    <div className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] md:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <LayoutGrid size={18} />
          </div>
          <div>
            <p className="text-xs tracking-wide text-[var(--muted)]">
              عدد المشاريع
            </p>
            <p className="card-title text-[var(--text-main)]">
              {totalCount} مشروع
            </p>
          </div>
        </div>

        <p className="text-xs text-[var(--muted)] md:text-sm">
          فلترة حسب <span className="font-medium text-[var(--text-soft)]">الحالة</span> أو{" "}
          <span className="font-medium text-[var(--text-soft)]">المدينة</span>
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <p className="mb-3 text-xs font-medium tracking-wide text-[var(--muted)]">
            حسب الحالة
          </p>
          <div className="flex flex-wrap gap-2.5">
            {statuses.map((status) => {
              const isActive = status === activeStatus;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setActiveStatus(status)}
                  className={`
                    rounded-xl border px-4 py-2.5 text-sm font-medium
                    transition-all duration-200
                    ${
                      isActive
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white shadow-[0_8px_24px_rgba(10,102,255,0.22)]"
                        : "border-[var(--border)] bg-white text-[var(--text-soft)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-soft)] hover:text-[var(--text-main)]"
                    }
                  `}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-medium tracking-wide text-[var(--muted)]">
            حسب المدينة
          </p>
          <div className="flex flex-wrap gap-2.5">
            {cities.map((city) => {
              const isActive = city === activeCity;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => setActiveCity(city)}
                  className={`
                    rounded-xl border px-4 py-2.5 text-sm font-medium
                    transition-all duration-200
                    ${
                      isActive
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_8px_24px_rgba(47,128,237,0.22)]"
                        : "border-[var(--border)] bg-white text-[var(--text-soft)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-soft)] hover:text-[var(--text-main)]"
                    }
                  `}
                >
                  {city}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
