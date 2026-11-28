"use client";

/**
 * A scroll-driven stacking card parallax — sticky cards pin and scale down as
 * later cards scroll up over them, building a layered depth stack.
 *
 * Portfolio adaptation: cards are data-driven (projects), each card links to
 * its detail page, images go through next/image, card surfaces have a light
 * and a dark tone, the inner image counter-zooms with scroll, and the layout
 * stacks vertically on small screens.
 */

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionStyle, type MotionValue } from "motion/react";
import { ArrowUpRight } from "@/components/site/icons";

function findScroller(el: HTMLElement): HTMLElement | undefined {
  let node = el.parentElement;
  while (node) {
    if (node.hasAttribute("data-lenis-prevent")) return node;
    const oy = getComputedStyle(node).overflowY;
    if ((oy === "auto" || oy === "scroll") && node.scrollHeight > node.clientHeight) return node;
    node = node.parentElement;
  }
  return undefined;
}

export type StackCard = {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
  meta?: string;
  tags?: string[];
  tone: { light: string; dark: string };
};

type CardProps = StackCard & {
  i: number;
  total: number;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
};

const Card = ({
  i,
  total,
  title,
  description,
  image,
  imageAlt,
  href,
  meta,
  tags,
  tone,
  progress,
  range,
  targetScale,
}: CardProps) => {
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: container, offset: ["start end", "start start"] });
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.6, 1]);
  const scale = useTransform(progress, range, [1, targetScale]);

  return (
    <div ref={container} className="sticky top-0 flex h-svh items-center justify-center">
      <motion.article
        style={
          {
            scale,
            top: `calc(-5vh + ${i * 25}px)`,
            "--tone-l": tone.light,
            "--tone-d": tone.dark,
          } as unknown as MotionStyle
        }
        className="group relative flex h-[min(78svh,600px)] w-[92%] max-w-[1100px] origin-top flex-col overflow-hidden rounded-[28px] border border-black/5 bg-(--tone-l) p-6 text-neutral-900 shadow-[0_-20px_60px_-30px_rgb(0_0_0/0.35)] sm:p-10 dark:border-white/8 dark:bg-(--tone-d) dark:text-neutral-100"
      >
        <header className="flex items-baseline justify-between gap-4">
          <span className="font-mono text-xs tabular-nums opacity-60">
            {String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          {meta && <span className="font-mono text-xs uppercase tracking-[0.18em] opacity-60">{meta}</span>}
        </header>

        <div className="mt-4 flex min-h-0 flex-1 flex-col gap-6 md:mt-8 md:flex-row md:gap-12">
          <div className="flex shrink-0 flex-col md:w-[38%]">
            <h3 className="text-[clamp(1.6rem,1.1rem+2vw,2.8rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
              {title}
            </h3>
            <p className="mt-4 text-sm leading-relaxed opacity-75 sm:text-base">{description}</p>
            {tags && tags.length > 0 && (
              <ul className="mt-5 hidden flex-wrap gap-1.5 sm:flex">
                {tags.slice(0, 4).map((t) => (
                  <li key={t} className="rounded-full border border-current/15 px-2.5 py-1 text-[11px] opacity-80">
                    {t}
                  </li>
                ))}
              </ul>
            )}
            <Link
              href={href}
              className="mt-auto inline-flex w-fit items-center gap-2 pt-6 text-sm font-medium after:absolute after:inset-0 after:content-['']"
            >
              <span className="underline decoration-current/30 underline-offset-4 transition-colors group-hover:decoration-current">
                View case study
              </span>
              <ArrowUpRight
                className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden rounded-[20px] bg-black/10">
            <motion.div className="absolute inset-0" style={{ scale: imageScale }}>
              <Image
                src={image}
                alt={imageAlt}
                fill
                sizes="(min-width: 1100px) 640px, (min-width: 768px) 55vw, 90vw"
                className="object-cover object-top"
              />
            </motion.div>
          </div>
        </div>
      </motion.article>
    </div>
  );
};

const Stack = ({ cards, scroller }: { cards: StackCard[]; scroller: HTMLElement | null }) => {
  const scrollerRef = useRef<HTMLElement | null>(scroller);
  scrollerRef.current = scroller;
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    ...(scroller ? { container: scrollerRef } : {}),
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <div ref={containerRef}>
      {cards.map((card, i) => {
        const targetScale = 1 - (cards.length - i) * 0.04;
        return (
          <Card
            key={card.id}
            i={i}
            total={cards.length}
            {...card}
            progress={scrollYProgress}
            range={[i / cards.length, 1]}
            targetScale={targetScale}
          />
        );
      })}
    </div>
  );
};

const StackingCardsParallax = ({ cards }: { cards: StackCard[] }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [scroller, setScroller] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (rootRef.current) setScroller(findScroller(rootRef.current) ?? null);
  }, []);

  return (
    <div ref={rootRef} className="relative w-full">
      <Stack cards={cards} scroller={scroller} />
    </div>
  );
};

export default StackingCardsParallax;
