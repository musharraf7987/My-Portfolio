"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/ease";

// Module state: false during SSR and the hydration render, true afterwards.
// The very first paint is never hidden (good for LCP); every client-side
// navigation after that gets the full transition.
let hydrated = false;

/**
 * Route transition. A template re-mounts on every navigation, so each page
 * enters with a curtain wipe + content fade. Only opacity is animated on the
 * page wrapper (a transform/filter there would break `position: fixed`
 * headers, footers and sticky scenes inside the page).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const isFirstPaint = !hydrated;

  useEffect(() => {
    hydrated = true;
  }, []);

  const animate = !isFirstPaint && !reduce;

  return (
    <>
      {animate && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[90] origin-top bg-foreground"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.8, ease: EASE_IN_OUT }}
        />
      )}
      <motion.div
        initial={animate ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.3 }}
      >
        {children}
      </motion.div>
    </>
  );
}
