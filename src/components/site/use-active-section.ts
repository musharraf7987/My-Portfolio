"use client";

import { useEffect, useState } from "react";

/**
 * Which section id owns the middle of the viewport: the one that started
 * highest above the midline's position. Past the last section (the footer)
 * that section stays active, and on the hero nothing is.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;

    let raf = 0;
    const measure = () => {
      raf = 0;
      if (window.scrollY < window.innerHeight * 0.5) {
        setActive(null);
        return;
      }
      const mid = window.innerHeight * 0.5;
      let best: HTMLElement | null = null;
      let bestTop = -Infinity;
      for (const el of els) {
        const top = el.getBoundingClientRect().top;
        if (top <= mid && top > bestTop) {
          best = el;
          bestTop = top;
        }
      }
      setActive(best?.id ?? null);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  return active;
}
