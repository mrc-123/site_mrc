import Link from "next/link";
import { ArrowUpLeft, Building2, CheckCircle2, MapPin } from "lucide-react";
import ScrollReveal from "./ScrollReveal";
import type { HomeProject } from "./NewPropertiesGrid";

export default function InvestmentSection({ projects, offer }: { projects: HomeProject[]; offer?: string }) {
  const listed = projects.filter((project) => project.commercial === "for_sale");
  const stats = [
    { label: "مشاريع في المحفظة", value: projects.length, Icon: Building2 },
    { label: "مشاريع مطروحة للبيع", value: listed.length, Icon: CheckCircle2 },
    { label: "المدن", value: new Set(projects.map((project) => project.city).filter(Boolean)).size, Icon: MapPin },
  ];

  return (
    <section className="py-16 sm:py-24 bg-[#F6F6F4] border-y border-[#E5E5E5]/70">
      <div className="container-custom">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
            <div className="lg:col-span-5">
              <h2 className="text-[32px] sm:text-[44px] font-bold leading-[1.2]">فرص عقارية<br />من مشاريع مساكن</h2>
              <p className="mt-3 text-[14px] text-[#595959] leading-relaxed">تصفّح المشاريع المطروحة للبيع وراجع تفاصيلها قبل اختيار الوحدة.</p>
            </div>
            {projects.length > 0 && <dl className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {stats.map(({ label, value, Icon }) => <div key={label} className="bg-white rounded-xl border border-[#E5E5E5] p-5">
                <Icon size={18} aria-hidden="true" />
                <dt className="text-xs text-[#595959] mt-2">{label}</dt>
                <dd className="text-2xl font-bold">{new Intl.NumberFormat("ar-SA").format(value)}</dd>
              </div>)}
            </dl>}
          </div>
          <div className="flex items-center justify-between gap-4 mb-5">
            <h3 className="text-[20px] sm:text-[24px] font-bold">{offer ? "العروض الحالية" : "مشاريع للبيع"}</h3>
            <Link href={offer ? "/offers" : "/projects"} className="inline-flex gap-1.5 items-center text-sm">عرض المزيد <ArrowUpLeft size={16} /></Link>
          </div>
          {offer ? (
            <Link href="/offers" className="flex justify-between gap-4 bg-white rounded-xl border border-[#E5E5E5] p-5 font-semibold">{offer}<ArrowUpLeft size={18} /></Link>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {listed.slice(0, 2).map((project) => (
                <Link key={project.id} href={`/projects/${encodeURIComponent(project.id)}`} className="flex items-center justify-between gap-4 bg-white rounded-xl border border-[#E5E5E5] p-5 sm:p-7">
                  <div><strong className="block">{project.title}</strong><span className="text-sm text-[#595959]">{project.location}</span></div>
                  <ArrowUpLeft size={18} />
                </Link>
              ))}
              {listed.length === 0 && <p className="text-sm text-[#595959]">تواصل مع المبيعات للاستفسار عن الطرح الحالي.</p>}
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
