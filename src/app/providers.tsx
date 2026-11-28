"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "@/components/site/theme-provider";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { SoundEffects } from "@/components/site/sound";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      {/* "user": every Motion animation respects prefers-reduced-motion. */}
      <MotionConfig reducedMotion="user">
        <SoundEffects />
        <SmoothScroll>{children}</SmoothScroll>
      </MotionConfig>
    </ThemeProvider>
  );
}
