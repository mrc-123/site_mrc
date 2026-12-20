'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpLeft, ChevronLeft, Pause, Play, Sparkles } from 'lucide-react';
import { CONTACT } from '@/lib/contact';

const imageSizes = "(min-width: 1400px) 1304px, (min-width: 1024px) calc(100vw - 6rem), (min-width: 640px) calc(100vw - 3.5rem), calc(100vw - 2rem)";
const slides = [
  { src: "/image/navera-jeddah-dusk.png", alt: "واجهة فندق نافيرا في جدة عند الغسق", title: "مشاريعنا العقارية", name: "الفندق" },
  { src: "/image/masaken-office-dusk.png", alt: "واجهة مكتب مساكن الرفاهية عند الغسق", title: "مكتب الشركة", name: "المكتب" },
  { src: "/image/residential-facade-evening.png", alt: "واجهة مبنى سكني في ضوء المساء", title: "المشاريع السكنية", name: "المبنى السكني" },
  { src: "/image/white-residential-building.png", alt: "مبنى سكني أبيض بين نخيلتين عند الغروب", title: "المشاريع السكنية", name: "المبنى السكني الأبيض" },
  { src: "/image/maqam-project.png", alt: "واجهة مشروع مقام على زاوية شارعين", title: "مشروع مقام", name: "مشروع مقام" },
];

const motionPreference = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const media = window.matchMedia(motionPreference);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export default function HeroSection() {
  const [slideNumber, setSlideNumber] = useState(0);
  const [loadedSlides, setLoadedSlides] = useState<number[]>([]);
  const activeIndex = slideNumber % slides.length;
  const previousIndex = (slideNumber - 1) % slides.length;
  const nextIndex = (activeIndex + 1) % slides.length;
  const nextReady = nextIndex === 0 || loadedSlides.includes(nextIndex);
  const [playback, setPlayback] = useState<boolean | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(motionPreference).matches,
    () => false,
  );
  const isPlaying = playback ?? !prefersReducedMotion;

  useEffect(() => {
    if (!nextReady || !isPlaying) return;
    const timer = window.setTimeout(() => setSlideNumber((number) => number + 1), 6000);
    return () => window.clearTimeout(timer);
  }, [isPlaying, nextReady, slideNumber]);

  const [explorePillPos, setExplorePillPos] = useState<{ x: number; y: number } | null>(null);
  const [isHoveringImage, setIsHoveringImage] = useState(false);
  const heroImageContainerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!heroImageContainerRef.current) return;
    const rect = heroImageContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setExplorePillPos({ x, y });
  };

  return (
    <section className="relative pt-8 pb-14 lg:pt-12 lg:pb-20 bg-white overflow-hidden">
      <div className="container-custom">
        {/* Hero Top Grid: Heading on left, Description on right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start mb-8 lg:mb-12">
          {/* Main Headline with line-by-line editorial reveal */}
          <div className="lg:col-span-8">
            <h1 className="animate-hero-title text-[38px] sm:text-[54px] lg:text-[70px] font-bold text-[#111111] leading-[1.06] tracking-tight">
              اعثر على مسكن <br className="hidden sm:inline" /><span className="text-[var(--brand-heading)]">تسمّيه بيتك</span>
            </h1>
            <div className="animate-hero-cta mt-6 flex items-center gap-4">
              <a
                href={CONTACT.tel.sales}
                className="btn-primary group"
              >
                <span>اتصل بالمبيعات</span>
                <ArrowUpLeft className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>
              <Link
                href="/projects"
                className="btn-secondary group"
              >
                <span>تصفّح المشاريع</span>
              </Link>
            </div>
          </div>

          {/* Supporting Copy */}
          <div className="lg:col-span-4 lg:pt-3">
            <p className="animate-hero-desc text-[14px] sm:text-[15px] leading-relaxed text-[#595959] font-normal">
              مساكن الرفاهية للتطوير العقاري. نطوّر مشاريع سكنية واستثمارية، ونضع الموقع وتخطيط المساحات في صلب كل مشروع.
            </p>
            <div className="animate-hero-desc mt-4 flex items-center gap-3 text-[12px] text-[#555555]">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-[pulseGently_3s_ease-in-out_infinite]"></span>
                <span>مساكن الرفاهية للتطوير العقاري</span>
              </span>
              <span>•</span>
              <span>جدة، المملكة العربية السعودية</span>
            </div>
          </div>
        </div>

        {/* Hero Architectural Image with Cinematic Curtain & Depth Reveal */}
        <div 
          ref={heroImageContainerRef}
          onMouseEnter={() => setIsHoveringImage(true)}
          onMouseLeave={() => setIsHoveringImage(false)}
          onMouseMove={handleMouseMove}
          className="animate-hero-curtain relative w-full aspect-[16/9] overflow-hidden rounded-xl bg-[#F6F6F4] shadow-[0_8px_30px_rgba(0,0,0,0.06)] cursor-crosshair group"
        >
          {slides.map((slide, index) => {
            const active = index === activeIndex;
            const layer = active ? "z-[2] opacity-100" : index === previousIndex ? "z-[1] opacity-100" : "opacity-0";
            return (
              <div key={slide.src} aria-hidden={!active} className={"absolute inset-0 motion-safe:transition-opacity motion-safe:duration-700 " + layer}>
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  preload={index === 0}
                  unoptimized={index === 0}
                  sizes={imageSizes}
                  onLoad={index > 0 ? () => setLoadedSlides((loaded) => loaded.includes(index) ? loaded : [...loaded, index]) : undefined}
                  className="object-cover object-center motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-out motion-safe:group-hover:scale-[1.025]"
                />
              </div>
            );
          })}

          {loadedSlides.includes(1) && (
            <div className="absolute bottom-3 start-3 z-10 flex gap-1 rounded-full bg-black/70 p-1 text-white sm:bottom-7 sm:start-7" role="group" aria-label="التحكم في صور الواجهة">
              <button
                type="button"
                aria-label={isPlaying ? "إيقاف تبديل الصور" : "تشغيل تبديل الصور"}
                onClick={() => setPlayback(!isPlaying)}
                className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
              >
                {isPlaying ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
              </button>
              <button
                type="button"
                aria-label={"عرض صورة " + slides[nextIndex].name}
                disabled={!nextReady}
                onClick={() => setSlideNumber((number) => number + 1)}
                className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Contextual Explore Pill following pointer smoothly on desktop */}
          {isHoveringImage && explorePillPos && (
            <div
              className="absolute z-10 pointer-events-none hidden lg:flex items-center gap-1.5 bg-[#111111]/90 text-white text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-2xl backdrop-blur-md -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
              style={{
                left: `${explorePillPos.x}px`,
                top: `${explorePillPos.y}px`,
              }}
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>تأمّل العمارة</span>
            </div>
          )}

          {/* Subtle overlay badge entering smoothly */}
          <div className="animate-hero-badge absolute z-10 bottom-5 end-5 sm:bottom-7 sm:end-7 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-lg border border-[#E5E5E5] shadow-lg max-w-xs hidden sm:block transition-all duration-300 group-hover:border-[#111111]/30">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#595959]">
              مساكن الرفاهية
            </div>
            <div className="text-[13.5px] font-semibold text-[#111111] mt-0.5">
              {slides[activeIndex].title}
            </div>
            <div className="text-[11.5px] text-[#555555]">
              جدة · السعودية
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
