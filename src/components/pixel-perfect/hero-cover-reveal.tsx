"use client";

/**
 * A scroll-driven hero cover reveal — the hero pins in place (sticky) while the next section scrolls up and covers it, with a GSAP-scrubbed recede on the hero.
 */

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP, ScrollTrigger);

function findScroller(el: HTMLElement): Element | undefined {
  let node = el.parentElement;
  while (node) {
    if (node.hasAttribute("data-lenis-prevent")) return node;
    const oy = getComputedStyle(node).overflowY;
    if (
      (oy === "auto" || oy === "scroll") &&
      node.scrollHeight > node.clientHeight
    )
      return node;
    node = node.parentElement;
  }
  return undefined;
}

const HeroCoverReveal = ({
  hero,
  children,
  id,
  blur = true,
}: {
  hero: ReactNode;
  children: ReactNode;
  id?: string;
  /** Skip the blur while receding (use over WebGL heroes). */
  blur?: boolean;
}) => {
  const root = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const r = root.current;
      const hr = heroRef.current;
      const nx = next.current;
      if (!r || !hr || !nx) return;
      // Portfolio adaptation: no recede under reduced motion (the cover still slides over).
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const scroller = findScroller(r);

      gsap.fromTo(
        hr,
        { scale: 1, rotation: 0, yPercent: 0, ...(blur ? { filter: "blur(0px) brightness(1)" } : { opacity: 1 }) },
        {
          scale: 0.92,
          rotation: 6,
          yPercent: 20,
          transformOrigin: "center bottom",
          ...(blur ? { filter: "blur(4px) brightness(0.5)" } : { opacity: 0.35 }),
          ease: "none",
          scrollTrigger: {
            trigger: nx,
            scroller: scroller ?? undefined,
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        },
      );

      const ro =
        scroller instanceof Element
          ? new ResizeObserver(() => ScrollTrigger.refresh())
          : null;
      if (ro && scroller) ro.observe(scroller);
      return () => ro?.disconnect();
    },
    { scope: root },
  );

  return (
    // overflow-clip keeps the tilted hero from poking out below; unlike hidden, sticky still works.
    <div ref={root} id={id} className="relative w-full overflow-clip">
      <div
        ref={heroRef}
        className="sticky top-0 h-svh overflow-hidden will-change-transform"
      >
        {hero}
      </div>
      <div ref={next} className="relative z-10 bg-background">
        {children}
      </div>
    </div>
  );
};

export default HeroCoverReveal;
