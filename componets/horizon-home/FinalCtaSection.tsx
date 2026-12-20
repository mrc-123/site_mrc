'use client';


import Link from 'next/link';
import { ArrowUpLeft } from 'lucide-react';
import { CONTACT } from '@/lib/contact';
import ScrollReveal from './ScrollReveal';

export default function FinalCtaSection() {
  

  return (
    <section className="py-20 sm:py-28 bg-[#FFFFFF] border-t border-[#E5E5E5]/70">
      <div className="container-custom">
        <ScrollReveal direction="up" distance={20} duration={600}>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#777777]">
              مساكن الرفاهية
            </span>
            <h2 className="text-[36px] sm:text-[50px] font-bold text-[#111111] leading-[1.08] tracking-tight">
              خلّنا نساعدك تختار <br className="hidden sm:inline" />المسكن المناسب
            </h2>
            <p className="text-[15px] sm:text-[16px] leading-relaxed text-[#666666] max-w-xl mx-auto font-normal">
              تواصل مع فريق المبيعات للاستفسار عن المشاريع والوحدات المتاحة وترتيب المعاينة.
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <a
                href={CONTACT.whatsapp.sales} target="_blank" rel="noopener noreferrer"
                className="btn-primary btn-lg group"
              >
                <span>تواصل عبر واتساب</span>
                <ArrowUpLeft className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>
              <Link
                href="/projects"
                className="btn-secondary btn-lg"
              >
                تصفّح المشاريع
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
