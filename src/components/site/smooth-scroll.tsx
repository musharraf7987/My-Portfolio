"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Lenis, mounted once at the root.
 *
 * - GSAP's ticker drives Lenis (`autoRaf: false`) so ScrollTrigger and Lenis
 *   share one frame; `lenis.on('scroll', ScrollTrigger.update)` keeps them in sync.
 * - Framer Motion's `useScroll` reads native window scroll, which Lenis drives,
 *   so it stays in sync without extra wiring.
 * - Reduced motion: Lenis is not mounted at all (native scrolling).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, []);

  // Always mounted (so the tree never remounts); under reduced motion the
  // wheel is simply not smoothed and programmatic scrolls are instant.
  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.09,
        smoothWheel: !reduce,
        wheelMultiplier: 1,
        touchMultiplier: 1.2,
        anchors: false,
      }}
    >
      <LenisScrollTriggerBridge />
      {children}
    </ReactLenis>
  );
}

function LenisScrollTriggerBridge() {
  const pathname = usePathname();
  const lenis = useLenis(() => ScrollTrigger.update());

  // New route: jump to top instantly and recompute every trigger.
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname, lenis]);

  return null;
}

/** Scroll to an in-page id via Lenis (native fallback under reduced motion). */
export function useScrollTo() {
  const lenis = useLenis();
  return (target: string | number, offset = 0) => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenis && !reduce) {
      lenis.scrollTo(target, {
        offset,
        duration: 1.4,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
      return;
    }
    if (typeof target === "number") {
      window.scrollTo({ top: target });
      return;
    }
    const el = document.querySelector(target);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top });
    }
  };
}
