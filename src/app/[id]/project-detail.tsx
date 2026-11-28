"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Code as Code2, Globe, Cross as X } from "@/components/site/icons";
import type { RichProject } from "@/content/portfolio";
import { EASE_OUT, SPRING_PANEL } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { Reveal, ScrollProgress, SplitReveal } from "@/components/site/motion";
import { SoundToggle } from "@/components/site/sound";
import { ThemeToggle } from "@/components/site/theme-toggle";

export function ProjectDetail({ project, next }: { project: RichProject; next: RichProject }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const images = project.images?.length ? project.images : [{ url: project.img, alt: project.title }];
  const paragraphs = (project.longDesc ?? project.desc).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const visible = expanded ? paragraphs : paragraphs.slice(0, 2);

  const goBack = () => {
    const sameOrigin = document.referrer && new URL(document.referrer).origin === location.origin;
    if (sameOrigin && history.length > 1) router.back();
    else router.push("/");
  };

  return (
    <div id="top" className="relative min-h-svh">
      <ScrollProgress />
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between rounded-2xl border border-border bg-background/70 px-2 backdrop-blur-xl">
          <button
            type="button"
            onClick={goBack}
            className="group inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm transition-colors hover:bg-muted"
          >
            <ArrowLeft className="size-4 transition-transform duration-300 ease-out group-hover:-translate-x-0.5" aria-hidden="true" />
            Back
          </button>
          <p className="hidden truncate font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground sm:block">
            {project.kind} · {project.year}
          </p>
          <div className="flex items-center gap-1">
            <SoundToggle />
            <ThemeToggle size="sm" />
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto max-w-[1600px] px-5 pb-12 pt-32 sm:px-8 sm:pt-40 lg:px-12">
          <Reveal className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <span>{project.kind}</span>
            <span aria-hidden="true">/</span>
            <span>{project.duration}</span>
          </Reveal>
          <SplitReveal
            as="h1"
            immediate
            text={project.title}
            className="mt-6 max-w-[16ch] text-fluid-3xl font-semibold leading-[0.95] tracking-[-0.045em]"
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <Reveal delay={0.25}>
              <p className="max-w-2xl text-fluid-lg leading-snug text-muted-foreground">{project.tagline || project.desc}</p>
            </Reveal>
            <Reveal delay={0.35} className="flex flex-wrap gap-3">
              {project.demoLink && (
                <a
                  href={project.demoLink}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-foreground px-6 text-sm font-medium text-background transition-transform active:scale-[0.97]"
                >
                  <Globe className="size-4" aria-hidden="true" />
                  {project.isMobile ? "Get the app" : "Visit live site"}
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              )}
              {project.githubLink && (
                <a
                  href={project.githubLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full border border-border px-6 text-sm font-medium transition-colors hover:bg-muted active:scale-[0.97]"
                >
                  <Code2 className="size-4" aria-hidden="true" />
                  View code
                </a>
              )}
            </Reveal>
          </div>
        </section>

        {/* Cover */}
        <section className="px-3 sm:px-5">
          <Reveal y={60} className="mx-auto max-w-[1700px]">
            <button
              type="button"
              onClick={() => setLightbox(0)}
              className="block w-full overflow-hidden rounded-[clamp(1rem,2.5vw,2rem)] bg-muted"
              aria-label={`Open ${images[0].alt} full screen`}
            >
              {/* Any image shape fits whole; a soft blur of it fills the leftover space. */}
              <span className="relative block aspect-[4/3] w-full overflow-hidden sm:aspect-auto sm:h-[min(82svh,900px)]">
                <Image
                  src={images[0].url}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="640px"
                  className="scale-110 object-cover opacity-40 blur-2xl"
                />
                <span className="absolute inset-2 sm:inset-5">
                  <Image
                    src={images[0].url}
                    alt={images[0].alt}
                    fill
                    priority
                    sizes="(min-width: 1700px) 1700px, 100vw"
                    className="object-contain"
                  />
                </span>
              </span>
            </button>
          </Reveal>
        </section>

        {/* Story + facts */}
        <section className="mx-auto grid max-w-[1600px] gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-24 lg:px-12 lg:py-36">
          <div>
            <h2 className="mb-8 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Overview</h2>
            <div className="space-y-6 text-fluid-base leading-[1.75] text-foreground/85">
              <AnimatePresence initial={false}>
                {visible.map((p, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: EASE_OUT, delay: i > 1 ? Math.min((i - 2) * 0.03, 0.6) : 0 }}
                    className="whitespace-pre-line"
                  >
                    {p}
                  </motion.p>
                ))}
              </AnimatePresence>
            </div>
            {paragraphs.length > 2 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="mt-8 inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm transition-colors hover:bg-muted"
              >
                {expanded ? "Show less" : `Read the full story (${paragraphs.length - 2} more sections)`}
              </button>
            )}
          </div>

          <aside className="space-y-10 lg:sticky lg:top-28 lg:self-start">
            <dl className="grid grid-cols-2 gap-6 text-sm lg:grid-cols-1">
              <div>
                <dt className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Timeline</dt>
                <dd className="mt-2">{project.duration}</dd>
              </div>
              <div>
                <dt className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Platform</dt>
                <dd className="mt-2 capitalize">{project.category.join(" · ")}</dd>
              </div>
            </dl>
            <div>
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Stack</h2>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {project.stack.map((t) => (
                  <li key={t} className="rounded-full border border-border px-3 py-1.5 text-xs">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>

        {/* Gallery */}
        {images.length > 1 && (
          <section aria-labelledby="gallery-title" className="mx-auto max-w-[1700px] px-3 pb-24 sm:px-5 lg:pb-36">
            <h2 id="gallery-title" className="mb-8 px-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground sm:px-3 lg:px-7">
              Screens · {images.length}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
              {images.slice(1).map((image, idx) => (
                <li key={image.url + idx}>
                  <Reveal delay={(idx % 3) * 0.06} y={40} amount={0.15}>
                    <button
                      type="button"
                      onClick={() => setLightbox(idx + 1)}
                      className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted"
                      aria-label={`Open ${image.alt} full screen`}
                    >
                      <Image
                        src={image.url}
                        alt={image.alt}
                        fill
                        sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                      />
                    </button>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Next project */}
        <section className="border-t border-border">
          <Link
            href={`/${next.id}`}
            className="group mx-auto flex max-w-[1600px] flex-col gap-6 px-5 py-20 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12 lg:py-32"
          >
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Next project</p>
              <p className="mt-4 text-fluid-3xl font-semibold leading-[0.95] tracking-[-0.045em] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2">
                {next.title}
              </p>
            </div>
            <span className="grid size-16 shrink-0 place-items-center rounded-full bg-foreground text-background transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-45 sm:size-20">
              <ArrowRight className="size-6" aria-hidden="true" />
            </span>
          </Link>
        </section>
      </main>

      <Lightbox images={images} index={lightbox} onChange={setLightbox} />
    </div>
  );
}

function Lightbox({
  images,
  index,
  onChange,
}: {
  images: { url: string; alt: string }[];
  index: number | null;
  onChange: (i: number | null) => void;
}) {
  const lenis = useLenis();
  const open = index !== null;
  const [dir, setDir] = useState(1);

  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      setDir(delta);
      onChange((index + delta + images.length) % images.length);
    },
    [index, images.length, onChange],
  );

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [open, go, onChange, lenis]);

  return (
    <AnimatePresence>
      {open && index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={images[index].alt}
          data-lenis-prevent
          className="fixed inset-0 z-[80] flex flex-col bg-background/95 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
        >
          <div className="flex items-center justify-between px-4 py-4 sm:px-6">
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")} — {images[index].alt}
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => onChange(null)}
              className="grid size-10 place-items-center rounded-full border border-border transition-colors hover:bg-muted"
              aria-label="Close"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div
                key={index}
                custom={dir}
                className="absolute inset-0 px-4 pb-4 sm:px-16"
                initial={{ opacity: 0, x: dir * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -60 }}
                transition={SPRING_PANEL}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) go(1);
                  else if (info.offset.x > 80) go(-1);
                }}
              >
                <div className="relative h-full w-full">
                  <Image src={images[index].url} alt={images[index].alt} fill sizes="100vw" className="object-contain" />
                </div>
              </motion.div>
            </AnimatePresence>
            {images.length > 1 && (
              <>
                <NavButton side="left" onClick={() => go(-1)} />
                <NavButton side="right" onClick={() => go(1)} />
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NavButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous image" : "Next image"}
      className={cn(
        "absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-border bg-background/80 backdrop-blur transition-transform hover:scale-105 active:scale-95 sm:grid",
        side === "left" ? "left-3" : "right-3",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}
