import Link from "next/link";
import { ArrowUpLeft, MapPin, Layers, MessageCircle } from "lucide-react";
import ScrollReveal from "./ScrollReveal";

const features = [
  { title: "الموقع", description: "موقع كل مشروع والطريق إليه متاحان في صفحة التفاصيل.", Icon: MapPin },
  { title: "توزيع الوحدات", description: "استكشف الأدوار والمخططات في المشاريع التي تدعم المجسم التفاعلي.", Icon: Layers },
  { title: "التواصل المباشر", description: "اسأل فريق المبيعات عن التوفر أو رتّب موعدًا للمعاينة.", Icon: MessageCircle },
];

export default function TrustTestimonialsSection() {
  return (
    <section className="py-16 sm:py-24 bg-white border-t border-[#E5E5E5]/70">
      <div className="container-custom">
        <ScrollReveal>
          <div className="flex flex-wrap items-center justify-between gap-6 pb-10 border-b border-[#E5E5E5]">
            <h2 className="max-w-xl text-[30px] sm:text-[42px] font-bold leading-[1.2]">تعرّف على تفاصيل مشروعك قبل المعاينة</h2>
            <Link href="/faq" className="btn-secondary">الأسئلة الشائعة <ArrowUpLeft size={16} /></Link>
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-9">
          {features.map(({ title, description, Icon }) => (
            <ScrollReveal key={title}>
              <article className="bg-[#F6F6F4] p-6 sm:p-8 rounded-xl border border-[#E5E5E5] h-full">
                <Icon size={22} className="mb-4" /><h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-[#595959] leading-relaxed">{description}</p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
