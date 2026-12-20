"use client";

import Link from "next/link";
import { ArrowUpLeft, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ProjectPreviewCard, { type ProjectPreview } from "@/componets/ui/ProjectPreviewCard";
import ScrollReveal from "./ScrollReveal";

export type HomeProject = ProjectPreview & {
  city: string;
  commercial: string;
  construction: string;
};

export default function NewPropertiesGrid({ projects, unavailable }: { projects: HomeProject[]; unavailable: boolean }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const resumeAfter = useRef(0);
  const [paused, setPaused] = useState(false);
  const canScroll = projects.length > 1;

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !canScroll || paused) return;

    const mobile = window.matchMedia("(width < 48rem)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    function advance() {
      if (!track || !mobile.matches || reducedMotion.matches || document.hidden ||
        Date.now() < resumeAfter.current || track.matches(":focus-within")) return;

      const [first, second] = track.children;
      if (!first || !second || track.scrollWidth <= track.clientWidth) return;

      const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
      const end = track.scrollWidth - track.clientWidth;
      if (Math.abs(track.scrollLeft) >= end - 2) {
        track.scrollTo({ left: 0 });
      } else {
        track.scrollBy({ left: step, behavior: "smooth" });
      }
    }

    const visibleRatio = 0.35;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.intersectionRatio >= visibleRatio) timer = window.setInterval(advance, 4000);
    }, { threshold: visibleRatio });
    observer.observe(track);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [canScroll, paused]);

  const deferAutoplay = () => {
    resumeAfter.current = Date.now() + 8000;
  };

  return (
    <section id="home-properties" className="scroll-mt-24 py-14 sm:py-20 bg-white">
      <div className="container-custom">
        <ScrollReveal direction="up" distance={16} duration={500}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-[28px] sm:text-[36px] font-bold text-[#111111] tracking-tight">أحدث المشاريع</h2>
              <p className="text-[14px] text-[#595959] mt-1">اكتشف مشاريع مساكن ومواقعها وتفاصيلها.</p>
            </div>
            <div className="flex items-center justify-between gap-3">
              <Link href="/projects" className="group inline-flex items-center gap-2 text-[13.5px] font-medium">كل المشاريع <ArrowUpLeft size={16} aria-hidden="true" /></Link>
              {canScroll && (
                <button
                  type="button"
                  aria-label={paused ? "تشغيل التمرير التلقائي" : "إيقاف التمرير التلقائي"}
                  onClick={() => setPaused(!paused)}
                  className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#e5e5e5] hover:bg-[#f6f6f4] motion-reduce:hidden md:hidden"
                >
                  {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                </button>
              )}
            </div>
          </div>
        </ScrollReveal>
        <p role="status" className={projects.length ? "sr-only" : "text-[#595959]"}>
          {unavailable ? "تعذّر تحميل المشاريع حاليًا." : projects.length ? `عدد النتائج: ${projects.length}` : "لا توجد مشاريع مطابقة للبحث."}
        </p>
        <div
          ref={trackRef}
          onPointerDown={deferAutoplay}
          onTouchEnd={deferAutoplay}
          onWheel={deferAutoplay}
          className="grid gap-4 max-md:-mx-2 max-md:snap-x max-md:snap-proximity max-md:auto-cols-[min(84%,26rem)] max-md:grid-flow-col max-md:overflow-x-auto max-md:overscroll-x-contain max-md:scroll-px-2 max-md:px-2 max-md:pt-2 max-md:pb-4 md:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-3"
        >
          {projects.slice(0, 6).map((project, index) => (
            <ScrollReveal key={project.id} className="min-w-0 max-md:snap-start" distance={22} delay={(index % 3) * 100} duration={650}>
              <ProjectPreviewCard project={project} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
