"use client";

/**
 * StackScrollReveal: a deck of cards pinned to the viewport; scrolling peels
 * each one up and back in 3D to show the next.
 *
 * Portfolio adaptation: cards are data (any count), each links to its case
 * study, images use next/image, the local Lenis was removed (one global
 * instance drives the page) and the surface follows the theme.
 */

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "@/components/site/icons";
import { useReducedMotionSafe } from "@/components/site/motion";

export type RevealCard = {
  id: string;
  index: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
  meta?: string;
};

const PEEL_RX = 15;
const PEEK = 18;

function StackCard({
  card,
  index,
  total,
  progress,
  peelY,
  reduceMotion,
}: {
  card: RevealCard;
  index: number;
  total: number;
  progress: MotionValue<number>;
  peelY: number;
  reduceMotion: boolean;
}) {
  // The last card never peels: it is what you land on.
  const steps = Math.max(1, total - 1);
  const start = index / steps;
  const peel: [number, number] = [Math.min(0.99, start + 0.04), Math.min(1, start + 0.9 / steps)];
  const prevStart = index === 0 ? 0 : (index - 1) / steps + 0.04;
  const prevEnd = index === 0 ? 0.001 : Math.min(1, (index - 1) / steps + 0.9 / steps);
  const restY = Math.min(index, 3) * PEEK;
  const restScale = 1 - Math.min(index, 3) * 0.035;
  const last = index === total - 1;

  const wrapY = useTransform(progress, [prevStart, prevEnd], index === 0 ? [0, 0] : [restY, 0]);
  const wrapScale = useTransform(progress, [prevStart, prevEnd], index === 0 ? [1, 1] : [restScale, 1]);
  const innerY = useTransform(progress, peel, reduceMotion || last ? [0, 0] : [0, peelY]);
  const innerRx = useTransform(progress, peel, reduceMotion || last ? [0, 0] : [0, PEEL_RX]);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 w-full" style={{ zIndex: total - index }}>
      <motion.div
        className="pointer-events-auto w-full will-change-transform"
        style={{ y: wrapY, scale: wrapScale, transformOrigin: "50% 100%" }}
      >
        <motion.article
          className="group relative h-[min(72dvh,620px)] w-full overflow-hidden rounded-[28px] bg-muted"
          style={{ y: innerY, rotateX: innerRx, transformPerspective: 500, transformOrigin: "50% 100%" }}
        >
          <Image
            src={card.image}
            alt={card.imageAlt}
            fill
            sizes="(min-width: 1200px) 1160px, 95vw"
            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-black/10" aria-hidden="true" />
          <div className="relative flex h-full flex-col justify-between p-6 text-white sm:p-10">
            <div className="flex items-start justify-between gap-4">
              <p className="m-0 text-[clamp(2.75rem,7vw,5rem)] font-light leading-none tabular-nums tracking-[-0.04em]">
                {card.index}
              </p>
              {card.meta && <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/75">{card.meta}</p>}
            </div>
            <div className="flex items-end justify-between gap-6">
              <div className="flex max-w-[38rem] flex-col gap-3">
                <h3 className="m-0 text-[clamp(1.7rem,3.6vw,3.2rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-balance">
                  {card.title}
                </h3>
                <p className="m-0 text-[0.98rem] leading-relaxed text-pretty text-white/80">{card.description}</p>
              </div>
              <Link
                href={card.href}
                aria-label={`Open ${card.title} case study`}
                className="grid size-14 shrink-0 place-items-center rounded-full bg-white text-black transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] after:absolute after:inset-0 after:content-[''] group-hover:rotate-45"
              >
                <ArrowUpRight className="size-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.article>
      </motion.div>
    </div>
  );
}

export default function StackScrollReveal({ cards }: { cards: RevealCard[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [peelY, setPeelY] = useState(-860);
  const reduceMotion = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });

  useEffect(() => {
    const update = () => setPeelY(-(window.innerHeight + 120));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div className="px-4 sm:px-5">
      <div ref={trackRef} className="relative" style={{ height: `${Math.max(2, cards.length) * 110}vh` }}>
        <div className="sticky top-0 flex h-dvh items-center justify-center [perspective:1200px]">
          <div
            className="relative w-full max-w-[1200px] [transform-style:preserve-3d]"
            style={{ height: `calc(min(72dvh, 620px) + ${PEEK * 3}px)` }}
          >
            {cards.map((card, i) => (
              <StackCard
                key={card.id}
                card={card}
                index={i}
                total={cards.length}
                progress={scrollYProgress}
                peelY={peelY}
                reduceMotion={reduceMotion}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
