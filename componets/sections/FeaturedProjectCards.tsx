"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpLeft, MapPin } from "lucide-react";
import PortfolioImage from "@/componets/ui/PortfolioImage";
import styles from "@/app/home.module.css";

type ProjectCard = {
  id: string;
  title: string;
  location: string;
  cover?: string;
  status: string;
};

export default function FeaturedProjectCards({ projects }: { projects: ProjectCard[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const railId = useId();
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    function measure() {
      if (!element) return;
      const offset = Math.abs(element.scrollLeft);
      const start = offset < 2;
      const end = offset >= element.scrollWidth - element.clientWidth - 2;
      setEdges((current) => current.start === start && current.end === end ? current : { start, end });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", measure);
    };
  }, [projects.length]);

  function move(direction: number) {
    const element = rail.current;
    const first = element?.firstElementChild;
    if (!element || !first) return;
    const step = first.getBoundingClientRect().width + (parseFloat(getComputedStyle(element).columnGap) || 0);
    element.scrollBy({
      left: -direction * step,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <>
      <div className={`${styles.shell} ${styles.sectionHeader}`}>
        <h2 id="home-projects-title">مشاريع مساكن<br /><span>من التخطيط إلى التنفيذ</span></h2>
        <div className={styles.galleryActions}>
          {projects.length > 1 && (!edges.start || !edges.end) && (
            <div className={styles.galleryControls} role="group" aria-label="التنقل بين المشاريع">
              <button type="button" aria-label="المشروع السابق" aria-controls={railId} disabled={edges.start} onClick={() => move(-1)}><ArrowRight size={20} /></button>
              <button type="button" aria-label="المشروع التالي" aria-controls={railId} disabled={edges.end} onClick={() => move(1)}><ArrowLeft size={20} /></button>
            </div>
          )}
          <Link href="/projects" className={styles.outlineLink}>كل المشاريع <ArrowUpLeft size={17} aria-hidden="true" /></Link>
        </div>
      </div>
      <div ref={rail} id={railId} dir="rtl" className={styles.projectGrid} data-count={projects.length}>
        {projects.map((project) => (
          <Link key={project.id} href={`/projects/${encodeURIComponent(project.id)}`} className={styles.projectCard}>
            <div className={styles.projectImage}>
              <PortfolioImage src={project.cover} title="" featured={false} />
            </div>
            {project.status && <span className={styles.projectStatus}>{project.status}</span>}
            <div className={styles.projectCaption}>
              <div>
                {project.location && <p><MapPin size={15} aria-hidden="true" />{project.location}</p>}
                <h3>{project.title}</h3>
              </div>
              <ArrowUpLeft size={21} aria-hidden="true" />
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
