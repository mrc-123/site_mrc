"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const stars = Array.from({ length: 64 }, (_, index) => ({
  x: (index * 61.8034 + 7) % 100,
  y: (index * 37.2461 + 13) % 100,
  size: index % 9 === 0 ? 3 : index % 3 === 0 ? 2 : 1,
  depth: 0.35 + (index % 5) * 0.2,
  phase: (index * 1.37) % 9,
}));

export default function HeroStars() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const hero = layer?.parentElement;
    if (!layer || !hero) return;

    const motion = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== "mouse" || !hero || !layer) return;
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      layer.style.setProperty("--star-x", `${(x - 0.5) * 48}px`);
      layer.style.setProperty("--star-y", `${(y - 0.5) * 38}px`);
      layer.style.setProperty("--glow-x", `${x * 100}%`);
      layer.style.setProperty("--glow-y", `${y * 100}%`);
      layer.dataset.tracking = "true";
    }

    function reset() {
      layer?.removeAttribute("style");
      layer?.removeAttribute("data-tracking");
    }

    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    motion.addEventListener("change", reset);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);

  return (
    <div ref={layerRef} className="estate-hero-stars" aria-hidden="true">
      {stars.map(({ x, y, size, depth, phase }) => (
        <i
          key={x}
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: size,
            height: size,
            "--star-depth": depth,
            animationDelay: `-${phase}s`,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
