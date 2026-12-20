"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./ProjectCoverPreview.module.css";

const contentSelector = [
  "a", "button", "input", "select", "textarea", "label", "summary", "[tabindex]",
  "[role='button']", "[contenteditable]", "dialog", "iframe", "img",
  "h1", "h2", "h3", "h4", "h5", "h6", "p", "[data-view][data-rotatable-only]",
].join(", ");

export default function ProjectCoverPreview({ cover, children }: { cover: ReactNode; children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null);
  const [previewing, setPreviewing] = useState(false);

  useEffect(() => {
    const surface = page.current;
    if (!surface) return;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let press: { id: number; x: number; y: number } | undefined;
    let timer: number | undefined;

    function endPress() {
      window.clearTimeout(timer);
      timer = undefined;
      press = undefined;
      setPreviewing(false);
    }

    function onPointerDown(event: PointerEvent) {
      if (!event.isPrimary) {
        if (press) endPress();
        return;
      }
      if (press || event.button !== 0 || event.defaultPrevented) return;
      if (!(event.target instanceof Element) || event.target.closest(contentSelector)) return;

      press = { id: event.pointerId, x: event.clientX, y: event.clientY };
      timer = window.setTimeout(() => {
        timer = undefined;
        setPreviewing(true);
      }, 450);
    }

    function onPointerMove(event: PointerEvent) {
      if (timer === undefined || press?.id !== event.pointerId) return;
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) endPress();
    }

    function onPointerEnd(event: PointerEvent) {
      if (event.pointerId === press?.id) endPress();
    }

    surface.addEventListener("pointerdown", onPointerDown, options);
    surface.addEventListener("contextmenu", (event) => {
      if (press) event.preventDefault();
    }, options);
    window.addEventListener("pointermove", onPointerMove, options);
    window.addEventListener("pointerup", onPointerEnd, options);
    window.addEventListener("pointercancel", onPointerEnd, options);
    window.addEventListener("blur", endPress, options);
    window.addEventListener("keydown", (event) => {
      if (press && event.key === "Escape") endPress();
    }, options);
    document.addEventListener("visibilitychange", endPress, options);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={page} data-previewing={previewing} className={styles.page + " relative isolate bg-[#0a1723] text-[#202d37]"}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-0 h-svh">
          <div className="absolute inset-0">{cover}</div>
          <div className={styles.fade + " absolute inset-0 bg-linear-to-b from-[#0a1723]/60 to-[#0a1723]/75"} />
        </div>
      </div>
      <div className={styles.fade + " pb-10 md:pb-16"}>{children}</div>
    </div>
  );
}
