"use client";

/**
 * "Also shipped" as an app store: a shelf of products beside a phone that
 * opens each one's store listing. It browses itself until someone picks one.
 */

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, BatteryFull, ChevronLeft, Signal, Wifi } from "@/components/site/icons";
import { moreProjects, shortTitle, type RichProjectItem } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { Reveal, SplitReveal } from "./motion";

const Device = dynamic(() => import("@/components/reactbits/device"), { ssr: false });

function AppIcon({ project, className }: { project: RichProjectItem; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center bg-neutral-800 font-semibold text-white", className)}>
      {shortTitle(project.title).slice(0, 1)}
    </span>
  );
}

function shotsOf(project: RichProjectItem) {
  const list = project.images?.length ? project.images : [{ url: project.img, alt: project.title }];
  return list.slice(0, 5);
}

function StoreListing({ project }: { project: RichProjectItem }) {
  const facts = [
    { top: project.year.split("–")[0] || "n/a", bottom: "Released" },
    { top: project.isMobile ? "Mobile" : "Web", bottom: "Platform" },
    { top: String(project.stack.length), bottom: "Tools" },
  ];
  return (
    <motion.div
      key={project.id}
      className="absolute inset-0 flex flex-col overflow-hidden bg-neutral-950 px-[5.5cqmin] pb-[5cqmin] pt-[12cqmin] text-white"
      initial={{ opacity: 0, x: "12%" }}
      animate={{ opacity: 1, x: "0%" }}
      exit={{ opacity: 0, x: "-8%" }}
      transition={{ type: "spring", stiffness: 300, damping: 32 }}
    >
      <div className="flex items-center text-[3.6cqmin] font-medium text-brand">
        <ChevronLeft className="size-[5cqmin]" aria-hidden="true" /> Apps
      </div>
      <div className="mt-[3cqmin] flex items-center gap-[3.5cqmin]">
        <AppIcon project={project} className="size-[20cqmin] rounded-[5cqmin] text-[10cqmin]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[5.6cqmin] font-bold leading-tight tracking-tight">{shortTitle(project.title)}</p>
          <p className="mt-[0.6cqmin] truncate text-[3.2cqmin] text-white/55">{project.kind}</p>
          <Link
            data-device-tap
            href={`/${project.id}`}
            className="mt-[1.6cqmin] inline-flex h-[7cqmin] items-center gap-[1cqmin] rounded-full bg-brand px-[4cqmin] text-[3.3cqmin] font-bold text-white dark:text-neutral-950"
          >
            Open <ArrowUpRight className="size-[3.6cqmin]" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <dl className="mt-[4cqmin] grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-[2.4cqmin] text-center">
        {facts.map((f) => (
          <div key={f.bottom} className="flex flex-col-reverse">
            <dt className="text-[2.6cqmin] text-white/50">{f.bottom}</dt>
            <dd className="text-[3.8cqmin] font-semibold">{f.top}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-[3.5cqmin] min-h-0 flex-1 overflow-hidden">
        <motion.div
          className="flex h-full w-max gap-[2cqmin]"
          animate={{ x: ["0%", "-34%"] }}
          transition={{ duration: 11, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
        >
          {shotsOf(project).map((shot) => (
            <div
              key={shot.url}
              className={cn(
                "relative shrink-0 overflow-hidden rounded-[3cqmin] bg-white/10",
                project.isMobile ? "aspect-[9/16] h-full" : "aspect-[4/5] h-full",
              )}
            >
              <Image src={shot.url} alt={shot.alt} fill sizes="240px" className="object-cover object-top" />
            </div>
          ))}
        </motion.div>
      </div>

      <p className="mt-[3.5cqmin] line-clamp-2 shrink-0 text-[3.4cqmin] leading-snug text-white/75">{project.tagline}</p>
      <ul className="mt-[1cqmin] flex max-h-[13cqmin] shrink-0 flex-wrap gap-[1.2cqmin] overflow-hidden pt-[2cqmin]">
        {project.stack.slice(0, 5).map((t) => (
          <li key={t} className="whitespace-nowrap rounded-full bg-white/10 px-[2.2cqmin] py-[0.9cqmin] text-[2.7cqmin] text-white/80">
            {t}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

export function AppShelf() {
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const current = moreProjects[index];

  useEffect(() => {
    if (touched) return;
    const id = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % moreProjects.length);
    }, 4200);
    return () => clearInterval(id);
  }, [touched]);

  return (
    <div className="mx-auto max-w-[1700px] px-5 py-24 sm:px-8 lg:px-12 lg:py-36">
      <SplitReveal text="Also shipped." className="text-fluid-3xl font-semibold uppercase leading-[0.92] tracking-[-0.05em]" />
      <div className="mt-12 grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,0.8fr)] lg:gap-16">
        <ul className="order-2 divide-y divide-border border-y border-border lg:order-1">
          {moreProjects.map((p, i) => {
            const active = i === index;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  data-sound="tick"
                  onClick={() => {
                    setTouched(true);
                    setIndex(i);
                  }}
                  className="group flex w-full items-center gap-4 py-3.5 text-left"
                >
                  <AppIcon project={p} className="size-12 rounded-xl text-xl" />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-lg font-semibold tracking-tight transition-colors", active ? "text-brand" : "group-hover:text-brand")}>
                      {shortTitle(p.title)}
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {p.kind} · {p.year}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                      active ? "bg-brand text-white dark:text-neutral-950" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {active ? "Open" : "View"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <Reveal y={40} amount={0.1} className="order-1 justify-self-center lg:order-2">
          <Device width="min(68vw, 320px)" finish="black" float={1.2}>
            <div className="relative h-full w-full select-none overflow-hidden bg-neutral-950">
              <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-[8cqmin] pt-[3.4cqmin] text-[3.6cqmin] font-semibold text-white">
                <span className="tabular-nums">9:41</span>
                <span className="flex items-center gap-[1cqmin]">
                  <Signal className="size-[3.8cqmin]" aria-hidden="true" />
                  <Wifi className="size-[3.8cqmin]" aria-hidden="true" />
                  <BatteryFull className="size-[4.6cqmin]" aria-hidden="true" />
                </span>
              </div>
              <AnimatePresence initial={false}>
                <StoreListing key={current.id} project={current} />
              </AnimatePresence>
            </div>
          </Device>
        </Reveal>

        <div className="order-3 min-h-44" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                {String(index + 1).padStart(2, "0")} / {String(moreProjects.length).padStart(2, "0")}
              </p>
              <h3 className="mt-3 text-fluid-2xl font-semibold leading-none tracking-[-0.04em]">{shortTitle(current.title)}</h3>
              <p className="mt-4 max-w-sm text-muted-foreground">{current.tagline}</p>
              <Link href={`/${current.id}`} className="group mt-6 inline-flex items-center gap-2 text-sm font-medium">
                <span className="underline decoration-border underline-offset-[6px] group-hover:decoration-brand">Read the case study</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
