"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

/** Durations used everywhere (seconds). */
export const DUR = { fast: 0.18, base: 0.6, slow: 0.9, xslow: 1.2 } as const;

/**
 * `useReducedMotion`, but `false` until after hydration so server and first
 * client render always match. Use whenever the value changes rendered output.
 */
export function useReducedMotionSafe() {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && !!reduce;
}

function useSupportsViewTimeline() {
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    setSupported(
      typeof CSS !== "undefined" && CSS.supports?.("animation-timeline: view()") === true,
    );
  }, []);
  return supported;
}

/* ------------------------------------------------------------------------ */

// motion.create() must not run per render (it would remount every time).
type MotionDiv = typeof motion.div;
const motionCache = new Map<ElementType, MotionDiv>();
function motionFor(as: ElementType): MotionDiv {
  let comp = motionCache.get(as);
  if (!comp) {
    comp = motion.create(as as never) as unknown as MotionDiv;
    motionCache.set(as, comp);
  }
  return comp;
}

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: ElementType;
  once?: boolean;
  amount?: number;
  blur?: boolean;
  style?: CSSProperties;
};

/** Section/element entrance: rise + fade (reduced motion: fade only). */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  as = "div",
  once = true,
  amount = 0.25,
  blur = false,
  style,
}: RevealProps) {
  // MotionConfig reducedMotion="user" (app/providers) drops the transform for
  // reduced-motion users, leaving a plain fade. No reduce branch here, so SSR
  // and hydration always agree.
  const Comp = motionFor(as);
  return (
    <Comp
      className={className}
      style={style}
      initial={{ opacity: 0, y, ...(blur ? { filter: "blur(8px)" } : null) }}
      whileInView={{ opacity: 1, y: 0, ...(blur ? { filter: "blur(0px)" } : null) }}
      viewport={{ once, amount }}
      transition={{ duration: DUR.slow, ease: EASE_OUT, delay }}
    >
      {children}
    </Comp>
  );
}

/* ------------------------------------------------------------------------ */

/**
 * Masked line-by-word reveal for headlines. Each word slides up from behind
 * its own clip, staggered. Screen readers get the plain string.
 */
export function SplitReveal({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.045,
  as = "h2",
  immediate = false,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  as?: ElementType;
  /** Animate on mount instead of when scrolled into view (heroes). */
  immediate?: boolean;
}) {
  const Comp = as;
  const words = text.split(" ");
  const trigger = immediate
    ? { animate: "show" as const }
    : { whileInView: "show" as const, viewport: { once: true, amount: 0.5 } };
  return (
    <Comp className={className}>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden="true" initial="hide" {...trigger} className="inline">
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom"
          >
            <motion.span
              className={cn("inline-block will-change-transform", wordClassName)}
              variants={{
                hide: { y: "105%" },
                show: {
                  y: "0%",
                  transition: {
                    duration: DUR.slow,
                    ease: EASE_OUT,
                    delay: delay + i * stagger,
                  },
                },
              }}
            >
              {word}
            </motion.span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </motion.span>
    </Comp>
  );
}

/* ------------------------------------------------------------------------ */

/**
 * Paragraph whose words light up as it scrolls through the viewport.
 * CSS `animation-timeline: view()` where supported; Motion `useScroll` otherwise.
 */
export function ScrollFillText({
  text,
  className,
  as = "p",
  highlight = [],
}: {
  text: string;
  className?: string;
  as?: ElementType;
  /** Words to tint with the brand colour. */
  highlight?: string[];
}) {
  const ref = useRef<HTMLElement>(null);
  const supported = useSupportsViewTimeline();
  const reduce = useReducedMotionSafe();
  const jsMode = supported === false && !reduce;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  const Comp = as;
  return (
    <Comp ref={ref} className={cn("relative", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => {
          const isHi = highlight.some((h) => w.toLowerCase().includes(h.toLowerCase()));
          return (
            <FillWord
              key={`${w}-${i}`}
              progress={scrollYProgress}
              range={[i / words.length, (i + 1) / words.length]}
              js={jsMode}
              className={isHi ? "text-brand" : undefined}
            >
              {w}
            </FillWord>
          );
        })}
      </span>
    </Comp>
  );
}

function FillWord({
  children,
  progress,
  range,
  js,
  className,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  js: boolean;
  className?: string;
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <>
      <motion.span
        className={cn(!js && "sd-fill-word", className)}
        style={js ? { opacity } : undefined}
      >
        {children}
      </motion.span>{" "}
    </>
  );
}

/* ------------------------------------------------------------------------ */

/** Thin page-progress bar. CSS scroll() timeline, JS spring fallback. */
export function ScrollProgress({ className }: { className?: string }) {
  const supported = useSupportsViewTimeline();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.4 });
  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-brand",
        supported && "sd-progress",
        className,
      )}
      style={supported === false ? { scaleX } : supported ? undefined : { scaleX: 0 }}
    />
  );
}

/* ------------------------------------------------------------------------ */

/** Scroll-linked vertical parallax for media. */
export function Parallax({
  children,
  className,
  speed = 0.15,
}: {
  children: ReactNode;
  className?: string;
  /** Fraction of the element height to travel across the viewport. */
  speed?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${-speed * 100}%`, `${speed * 100}%`]);
  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <motion.div className="h-full w-full will-change-transform" style={reduce ? undefined : { y, scale: 1 + speed * 1.2 }}>
        {children}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */

/** Infinite marquee (CSS-only, pauses on hover, static under reduced motion). */
export function Marquee({
  children,
  className,
  reverse = false,
  duration = 40,
  gap = "3rem",
}: {
  children: ReactNode;
  className?: string;
  reverse?: boolean;
  duration?: number;
  gap?: string;
}) {
  return (
    <div
      className={cn("group flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]", className)}
      style={{ "--gap": gap, "--marquee-duration": `${duration}s`, gap } as CSSProperties}
    >
      {[0, 1].map((k) => (
        <div
          key={k}
          aria-hidden={k === 1}
          className={cn(
            "flex shrink-0 items-center justify-around animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none",
            reverse && "[animation-direction:reverse]",
          )}
          style={{ gap }}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
