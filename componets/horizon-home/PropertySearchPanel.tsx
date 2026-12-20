"use client";

import { useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import ScrollReveal from "./ScrollReveal";
import NewPropertiesGrid, { type HomeProject } from "./NewPropertiesGrid";

const tabs = [
  { id: "all", label: "كل المشاريع" },
  { id: "sale", label: "للبيع" },
  { id: "development", label: "قيد الإنشاء" },
  { id: "completed", label: "مكتملة" },
] as const;

const blank = { city: "", keyword: "" };
const normalise = (value: string) => value.trim().replace(/[\u064B-\u065F\u0670]/g, "").replace(/[أإآ]/g, "ا").toLowerCase();
const field = "w-full min-w-0 rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-[13.5px] text-[#111111]";

export default function PropertySearchPanel({ projects, unavailable }: { projects: HomeProject[]; unavailable: boolean }) {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("all");
  const [fields, setFields] = useState(blank);
  const [applied, setApplied] = useState(blank);
  const cities = [...new Set(projects.map((project) => project.city).filter(Boolean))];
  const filtered = projects.filter((project) => {
    const matchesTab = tab === "all" ||
      (tab === "sale" && project.commercial === "for_sale") ||
      (tab === "development" && ["under_construction", "pre_construction"].includes(project.construction)) ||
      (tab === "completed" && ["completed", "delivered"].includes(project.construction));
    return matchesTab && (!applied.city || project.city === applied.city)
      && normalise(`${project.title} ${project.location}`).includes(normalise(applied.keyword));
  });

  return (
    <>
      <section className="pt-4 pb-16 bg-white border-b border-[#E5E5E5]/60" aria-labelledby="search-section-heading">
        <div className="container-custom">
          <ScrollReveal direction="up" distance={18} duration={500}>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
              <h2 id="search-section-heading" className="text-[28px] sm:text-[38px] font-bold leading-tight">ابحث عن مشروع<br className="hidden sm:inline" /> يناسبك</h2>
              <p className="text-[14.5px] text-[#555555] max-w-md leading-relaxed">اختر حالة المشروع والمدينة، أو ابحث باسمه أو الحي.</p>
            </div>
          </ScrollReveal>
          <ScrollReveal direction="up" distance={24} delay={100} duration={600}>
            <div className="bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
              <div className="flex flex-wrap items-center gap-1 sm:gap-2 pb-5 border-b border-[#E5E5E5]" role="group" aria-label="حالة المشروع">
                {tabs.map(({ id, label }) => (
                  <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
                    className={`px-4 py-2 text-[13.5px] rounded-md font-medium transition-colors cursor-pointer ${tab === id ? "bg-[#111] text-white" : "text-[#444] hover:bg-[#F6F6F4]"}`}>
                    {label}
                  </button>
                ))}
              </div>
              <form className="pt-5" role="search" aria-label="البحث في مشاريع مساكن" onSubmit={(event) => {
                event.preventDefault();
                setApplied(fields);
              }}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <label className="grid gap-1.5 text-[12px] font-semibold">المدينة
                    <select value={fields.city} onChange={(event) => setFields({ ...fields, city: event.target.value })} className={field}>
                      <option value="">كل المدن</option>
                      {cities.map((city) => <option key={city}>{city}</option>)}
                    </select>
                  </label>
                  <label className="grid gap-1.5 text-[12px] font-semibold">اسم المشروع أو الحي
                    <input type="search" value={fields.keyword} onChange={(event) => setFields({ ...fields, keyword: event.target.value })} className={field} placeholder="مثال: النزهة" />
                  </label>
                </div>
                <div className="mt-5 pt-4 border-t border-[#F0F0EE] flex flex-wrap items-center justify-end gap-3">
                  <button type="button" onClick={() => { setFields(blank); setApplied(blank); setTab("all"); }} className="btn-secondary btn-sm">
                    <RotateCcw size={15} /> مسح التصفية
                  </button>
                  <button type="submit" className="btn-primary btn-sm"><Search size={15} /> بحث</button>
                </div>
              </form>
            </div>
          </ScrollReveal>
        </div>
      </section>
      <NewPropertiesGrid projects={filtered} unavailable={unavailable} />
    </>
  );
}
