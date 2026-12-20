import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import ScrollReveal from "./ScrollReveal";

const guides = [
  { title: "تعرّف على مساكن الرفاهية", category: "الشركة", image: "/image/masaken-office-dusk.png", href: "/about" },
  { title: "استكشف تفاصيل المشاريع", category: "المشاريع", image: "/image/architectural-showcase.png", href: "/projects" },
];

export default function JournalSection() {
  return (
    <section className="py-16 sm:py-24 bg-[#F6F6F4] border-t border-[#E5E5E5]/70">
      <div className="container-custom">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <h2 className="text-[28px] sm:text-[38px] font-bold tracking-tight">دليلك إلى مساكن</h2>
            <Link href="/faq" className="inline-flex items-center gap-1.5 text-sm">الأسئلة الشائعة <ArrowUpLeft size={16} /></Link>
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {guides.map((guide, index) => (
            <ScrollReveal key={guide.href} delay={index * 100}>
              <Link href={guide.href} className="group flex flex-col bg-white rounded-xl overflow-hidden border border-[#E5E5E5] h-full">
                <div className="relative aspect-[16/10] w-full bg-[#EEEEEC] overflow-hidden">
                  <Image src={guide.image} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  <span className="absolute top-4 start-4 bg-white px-3 py-1 rounded-full text-xs">{guide.category}</span>
                </div>
                <div className="p-5 flex justify-between items-center gap-2 font-bold">{guide.title}<ArrowUpLeft size={18} /></div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
