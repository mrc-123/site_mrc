"use client";

import { SlidersHorizontal } from "lucide-react";

type ProjectFiltersProps = {
  statuses: string[];
  cities: string[];
  totalCount: number;
  filteredCount: number;
  activeStatus: string;
  activeCity: string;
  onStatusChange: (s: string) => void;
  onCityChange: (c: string) => void;
};

export default function ProjectFilters({
  statuses,
  cities,
  totalCount,
  filteredCount,
  activeStatus,
  activeCity,
  onStatusChange,
  onCityChange,
}: ProjectFiltersProps) {
  return (
    <div
      className="
        mt-10
        flex
        w-full
        flex-col
        gap-4
        rounded-[22px]
        border border-[var(--border)]
        bg-white/80
        p-3
        shadow-[0_12px_40px_rgba(8,26,47,0.06)]
        backdrop-blur-xl

        md:p-4
        lg:w-full
      "
    >
      {/* Header + Stats row */}
      <div
        className="
          flex
          flex-wrap
          items-center
          justify-between
          gap-3
          px-1
          pt-1
        "
      >
        <div className="flex items-center gap-3">
          {/* Filter icon */}
          <div
            className="
              hidden
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-2xl
              bg-[var(--primary-soft)]
              text-[var(--primary)]

              md:flex
            "
          >
            <SlidersHorizontal size={18} />
          </div>
          <div>
            <p className="text-[11px] tracking-wide text-[var(--muted)] md:text-xs">
              عرض نتائج الفلترة
            </p>
            <p className="card-title !text-[17px] !leading-6 text-[var(--text-main)]">
              {filteredCount}&nbsp;
              <span className="text-[12px] font-normal text-[var(--muted)]">
                من أصل {totalCount} مشروع
              </span>
            </p>
          </div>
        </div>

        <p className="text-[11px] text-[var(--muted)] md:text-xs">
          فلترة حسب{" "}
          <span className="font-medium text-[var(--primary)]">الحالة</span> و
          <span className="font-medium text-[var(--accent)]">المدينة</span>
        </p>
      </div>

      <div className="space-y-2.5">
        {/* Status Filters (Primary color pill) */}
        <div>
          <p className="mb-1.5 px-1 text-[11px] font-medium tracking-wide text-[var(--muted)]">
            حسب الحالة
          </p>
          <div
            className="
              flex
              w-full
              gap-1
              overflow-x-auto
              [scrollbar-width:none]
              [&::-webkit-scrollbar]:hidden
            "
          >
            {statuses.map((filter) => {
              const selected = activeStatus === filter;
              return (
                <button
                  key={`status-${filter}`}
                  type="button"
                  onClick={() => onStatusChange(filter)}
                  className={`
                    relative
                    shrink-0
                    rounded-2xl
                    px-5
                    py-2.5
                    text-sm
                    font-medium
                    transition-all
                    duration-300

                    ${
                      selected
                        ? `
                          bg-[var(--primary)]
                          text-white
                          shadow-[0_8px_24px_rgba(10,102,255,0.22)]
                        `
                        : `
                          text-[var(--text-soft)]
                          hover:bg-[var(--primary-soft)]
                          hover:text-[var(--primary)]
                        `
                    }
                  `}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* City Filters (Accent color pill - same exact design system) */}
        <div>
          <p className="mb-1.5 px-1 text-[11px] font-medium tracking-wide text-[var(--muted)]">
            حسب المدينة
          </p>
          <div
            className="
              flex
              w-full
              gap-1
              overflow-x-auto
              [scrollbar-width:none]
              [&::-webkit-scrollbar]:hidden
            "
          >
            {cities.map((city) => {
              const selected = activeCity === city;
              return (
                <button
                  key={`city-${city}`}
                  type="button"
                  onClick={() => onCityChange(city)}
                  className={`
                    relative
                    shrink-0
                    rounded-2xl
                    px-5
                    py-2.5
                    text-sm
                    font-medium
                    transition-all
                    duration-300

                    ${
                      selected
                        ? `
                          bg-[var(--accent)]
                          text-white
                          shadow-[0_8px_24px_rgba(47,128,237,0.22)]
                        `
                        : `
                          text-[var(--text-soft)]
                          hover:bg-sky-50
                          hover:text-[var(--accent)]
                        `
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
