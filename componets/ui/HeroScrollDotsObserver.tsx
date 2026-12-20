"use client";

import { useEffect } from "react";

/**
 * Replaces the inline <script dangerouslySetInnerHTML> that caused Next.js 16
 * "Encountered a script tag while rendering React component" warning.
 *
 * Implements the EXACT same behaviour as the old script:
 *  - watches scroll of #hero-scroll-container (overflow-x scroll-snap gallery)
 *  - finds all [id^="hero-slide-"] slides
 *  - finds all [data-hero-dot] pagination dots
 *  - marks the dot whose slide is nearest the viewport CENTER as data-active=true
 *    (→ the .data-[active=true] CSS rule then enlarges & whitens it)
 *  - cleanup: removes event listener on unmount
 */
export default function HeroScrollDotsObserver({
  containerId = "hero-scroll-container",
  slidePrefix = "hero-slide-",
  dotSelector = "[data-hero-dot]",
}: {
  containerId?: string;
  slidePrefix?: string;
  dotSelector?: string;
}) {
  useEffect(() => {
    if (typeof document === "undefined") return;

    const container = document.getElementById(containerId);
    if (!container) return;

    const slides = container.querySelectorAll<HTMLElement>(
      `[id^="${slidePrefix}"]`
    );
    const dots = document.querySelectorAll<HTMLElement>(dotSelector);

    if (slides.length === 0) return;

    let rafId = 0;

    const updateActive = () => {
      const rect = container.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      let activeIdx = 0;
      let minDist = Infinity;
      slides.forEach((s, i) => {
        const sr = s.getBoundingClientRect();
        const sc = sr.left + sr.width / 2;
        const d = Math.abs(sc - center);
        if (d < minDist) {
          minDist = d;
          activeIdx = i;
        }
      });
      dots.forEach((d, i) => {
        d.setAttribute("data-active", String(i === activeIdx));
      });
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateActive();
      });
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    updateActive();

    return () => {
      container.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [containerId, slidePrefix, dotSelector]);

  return null;
}
