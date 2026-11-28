"use client";

/**
 * motion/timeline fed with the real career, split per project rather than per
 * year: every job and project start is its own stop on the ruler.
 */

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Briefcase as BriefcaseBusiness } from "@/components/site/icons";
import { Timeline, type TimelineEvent } from "@/components/motion/timeline";
import { journey } from "@/content/portfolio";
import { EASE_OUT } from "@/lib/ease";

function halfYear(date: string) {
  const [y, m] = date.split("-").map(Number);
  return `H${m <= 6 ? 1 : 2} ${y}`;
}

const EVENTS: TimelineEvent[] = journey.map((e) => ({
  id: e.id,
  date: e.date,
  title: e.title,
  meta: `${halfYear(e.date)} · ${e.meta}`,
  media: e.image ? (
    <div className="relative size-full">
      <Image src={e.image} alt="" fill sizes="340px" className="object-cover" />
    </div>
  ) : (
    <div className="relative grid size-full place-items-center overflow-hidden bg-foreground text-background">
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_20%,var(--color-brand),transparent)] opacity-60" />
      <div className="relative flex flex-col items-center gap-3 px-5 text-center">
        {e.kind === "job" && <BriefcaseBusiness className="size-6" aria-hidden="true" />}
        <p className="text-2xl font-semibold tracking-tight">{e.title}</p>
      </div>
    </div>
  ),
}));

const LATEST = journey[journey.length - 1].id;

export function JourneyTimeline() {
  const [value, setValue] = useState(LATEST);
  const current = journey.find((e) => e.id === value) ?? journey[journey.length - 1];

  return (
    <div>
      <Timeline
        events={EVENTS}
        value={value}
        onValueChange={setValue}
        height={460}
        itemWidth={320}
        aria-label="Career and project timeline"
      />
      <div className="mx-auto mt-6 flex min-h-24 max-w-xl flex-col items-center px-5 text-center" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
          >
            <p className="text-muted-foreground">{current.detail}</p>
            {current.href && (
              <Link href={current.href} className="group mt-3 inline-flex items-center gap-1.5 text-sm font-medium">
                <span className="underline decoration-border underline-offset-[6px] group-hover:decoration-foreground">
                  Open case study
                </span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
