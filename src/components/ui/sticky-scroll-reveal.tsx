"use client";

/**
 * StickyScroll (sticky-scroll-reveal), adapted for full-page scrolling.
 *
 * Text items scroll by on the left while the media stays pinned on the right.
 * Every image wipe is tied directly to scroll position through a soft spring,
 * so it runs forwards going down and exactly in reverse going up.
 * On small screens the media renders inline with each item instead.
 */

import React, { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { useReducedMotionSafe } from "@/components/site/motion";

export type StickyScrollItem = {
  title: string;
  description: string;
  eyebrow?: string;
  content?: React.ReactNode;
  footer?: React.ReactNode;
};

/** One pinned image. It wipes in around its boundary, and settles back as the next covers it. */
function MediaLayer({
  index,
  count,
  progress,
  reduce,
  children,
}: {
  index: number;
  count: number;
  progress: MotionValue<number>;
  reduce: boolean;
  children: React.ReactNode;
}) {
  const half = 0.34 / count;
  const at = index / count;
  const next = (index + 1) / count;
  const enter = useTransform(progress, [at - half, at + half], index === 0 ? [1, 1] : [0, 1]);
  const leave = useTransform(progress, [next - half, next + half], index === count - 1 ? [0, 0] : [0, 1]);
  const hidden = useTransform(enter, (v) => (1 - v) * 100);
  const clipPath = useMotionTemplate`inset(${hidden}% 0% 0% 0%)`;
  const scale = useTransform([enter, leave], ([e, l]: number[]) => 1.08 - 0.08 * e - 0.03 * l);
  const dim = useTransform(leave, [0, 1], [0, 0.45]);

  return (
    <motion.div className="absolute inset-0 overflow-hidden" style={reduce ? { opacity: enter } : { clipPath, zIndex: index }}>
      <motion.div className="absolute inset-0 will-change-transform" style={reduce ? undefined : { scale }}>
        {children}
      </motion.div>
      <motion.div aria-hidden="true" className="absolute inset-0 bg-black" style={{ opacity: dim }} />
    </motion.div>
  );
}

export const StickyScroll = ({
  content,
  contentClassName,
  className,
}: {
  content: StickyScrollItem[];
  contentClassName?: string;
  className?: string;
}) => {
  const [activeCard, setActiveCard] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start center", "end center"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.45, restDelta: 0.0005 });
  const cardLength = content.length;

  useMotionValueEvent(smooth, "change", (latest) => {
    const next = Math.min(cardLength - 1, Math.max(0, Math.floor(latest * cardLength)));
    setActiveCard((cur) => (cur === next ? cur : next));
  });

  return (
    <div ref={ref} className={cn("relative grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16", className)}>
      <div className="relative">
        {content.map((item, index) => {
          const active = activeCard === index;
          return (
            <div key={item.title + index} className="flex min-h-[auto] flex-col justify-center py-10 lg:min-h-[78vh] lg:py-0">
              {/* Inline media on small screens */}
              <div className="mb-6 overflow-hidden rounded-2xl border border-border bg-muted lg:hidden">
                {item.content}
              </div>
              {item.eyebrow && (
                <motion.p
                  animate={{ opacity: active ? 1 : 0.35 }}
                  transition={{ duration: 0.5, ease: EASE_OUT }}
                  className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground max-lg:!opacity-100"
                >
                  {item.eyebrow}
                </motion.p>
              )}
              <motion.h3
                animate={{ opacity: active ? 1 : 0.25, x: active ? 0 : -6 }}
                transition={{ duration: 0.6, ease: EASE_OUT }}
                className="font-serif text-fluid-2xl leading-[1.02] tracking-[-0.01em] max-lg:!opacity-100 max-lg:!translate-x-0"
              >
                {item.title}
              </motion.h3>
              <motion.p
                animate={{ opacity: active ? 1 : 0.25 }}
                transition={{ duration: 0.6, ease: EASE_OUT }}
                className="mt-5 max-w-md text-fluid-base leading-relaxed text-muted-foreground max-lg:!opacity-100"
              >
                {item.description}
              </motion.p>
              {item.footer && (
                <motion.div
                  animate={{ opacity: active ? 1 : 0.25 }}
                  transition={{ duration: 0.6, ease: EASE_OUT }}
                  className="mt-7 max-lg:!opacity-100"
                >
                  {item.footer}
                </motion.div>
              )}
            </div>
          );
        })}
      </div>

      <div className="hidden lg:block">
        <div
          className={cn(
            "sticky top-[14vh] h-[72vh] overflow-hidden rounded-3xl border border-border bg-muted",
            contentClassName,
          )}
        >
          {content.map((item, index) => (
            <MediaLayer key={item.title + index} index={index} count={cardLength} progress={smooth} reduce={reduce}>
              {item.content}
            </MediaLayer>
          ))}
          {/* Progress rail */}
          <div className="absolute bottom-5 left-5 right-5 z-20 flex items-center gap-3 font-mono text-[11px] tabular-nums text-white mix-blend-difference">
            <span>{String(activeCard + 1).padStart(2, "0")}</span>
            <span className="relative h-px flex-1 bg-white/30">
              <motion.span className="absolute inset-0 origin-left bg-white" style={{ scaleX: smooth }} />
            </span>
            <span>{String(cardLength).padStart(2, "0")}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
