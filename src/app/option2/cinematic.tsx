"use client";

/**
 * OPTION 2: "Cinematic"
 * Black and blue. Lines part around your cursor, projects peel off a 3D deck,
 * the rest live in an app store on a phone, the career runs on a draggable ruler,
 * and the footer is uncovered from underneath.
 */

import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowDownRight, ArrowUpRight } from "@/components/site/icons";
import {
  clients,
  contact,
  featuredProjects,
  person,
  projects,
  shortTitle,
  socials,
} from "@/content/portfolio";
import { BottomDock } from "@/components/site/bottom-dock";
import { Btn } from "@/components/site/buttons";
import { StatList } from "@/components/site/count-up";
import { ContactForm } from "@/components/site/contact-form";
import { AppShelf } from "@/components/site/app-shelf";
import { Elsewhere } from "@/components/site/showcase";
import { JourneyTimeline } from "@/components/site/journey-timeline";
import { ScrollLink } from "@/components/site/scroll-link";
import { Marquee, Reveal, ScrollProgress, SplitReveal } from "@/components/site/motion";
import { GithubIcon, LinkedinIcon, XIcon } from "@/components/site/brand-icons";
import {
  BentoGridShell,
  ChatTile,
  ChecklistTile,
  CommandTile,
  DeployTile,
  GaugeTile,
  IntegrationsTile,
  PipelineTile,
} from "@/components/site/rich-bento";
import HeroCoverReveal from "@/components/pixel-perfect/hero-cover-reveal";
import StackScrollReveal, { type RevealCard } from "@/components/stack-scroll-reveal";
import DownloadButton from "@/components/ui/download-button";

const BackgroundPaths = dynamic(() => import("@/components/kokonutui/background-paths"), { ssr: false });

export function Cinematic() {
  return (
    <div data-option="2" className="relative">
      <ScrollProgress />
      <BottomDock option={2} variant="icons" />
      <main id="main" className="relative z-10 overflow-clip rounded-b-[clamp(1.5rem,4vw,3.5rem)] bg-background shadow-[0_30px_70px_-20px_rgb(0_0_0/0.45)] dark:shadow-[0_1px_0_0_var(--border),0_40px_90px_-20px_color-mix(in_oklch,var(--color-brand)_22%,transparent)]">
        <HeroCoverReveal id="top" hero={<Hero />}>
          <div className="relative rounded-t-[clamp(1.5rem,4vw,3.5rem)] bg-background shadow-[0_-30px_80px_-30px_rgb(0_0_0/0.45)]">
            <About />
            <Work />
            <Clients />
            <Skills />
            <ExperienceSection />
            <Elsewhere />
            <Contact />
          </div>
        </HeroCoverReveal>
      </main>
      <Footer />
    </div>
  );
}

/* ------------------------------------------------------------------------ */

function Hero() {
  return (
    <div className="relative h-full text-brand">
      <BackgroundPaths className="h-full min-h-0" count={44} angle={-8}>
        <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 pb-24 pt-16 text-center text-foreground sm:px-8">
          <Reveal amount={0} className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3.5 py-1.5 text-xs text-muted-foreground backdrop-blur">
            <span className="size-1.5 rounded-full bg-brand" /> {person.availability}
          </Reveal>
          <SplitReveal as="h1" immediate text={`Hi, I'm ${person.firstName}.`} className="mt-6 text-fluid-display font-semibold leading-[0.92] tracking-[-0.055em]" delay={0.1} />
          <SplitReveal as="p" immediate text="I build things you can poke at." className="mt-3 text-fluid-2xl font-medium leading-[1] tracking-[-0.04em] text-brand" delay={0.35} />
          <Reveal amount={0} delay={0.6} className="mt-6 max-w-md text-fluid-base leading-relaxed text-muted-foreground">
            {person.role}. {projects.length} products shipped across web, iOS and Android.
          </Reveal>
          <Reveal amount={0} delay={0.7} className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Btn to="#work" kind="clip" icon={<ArrowDown className="size-4" aria-hidden="true" />}>
              See the work
            </Btn>
            <Btn to="#contact" kind="ghost">
              Get in touch
            </Btn>
          </Reveal>
        </div>
      </BackgroundPaths>
    </div>
  );
}

/* ------------------------------------------------------------------------ */

function About() {
  return (
    <section id="about" className="mx-auto max-w-[1700px] px-5 pb-20 pt-24 sm:px-8 lg:px-12 lg:pb-32 lg:pt-36">
      <div className="grid gap-10 lg:grid-cols-[14rem_1fr]">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">(01) About</p>
        <div>
          <SplitReveal
            text="Web, iOS and Android. One engineer, one standard."
            className="max-w-[24ch] text-fluid-3xl font-semibold uppercase leading-[0.92] tracking-[-0.05em]"
            stagger={0.03}
          />
          <Reveal className="mt-8">
            <p className="max-w-xl text-fluid-lg leading-snug text-muted-foreground">{person.short}</p>
          </Reveal>
          <StatList
            className="mt-16 grid grid-cols-2 border-t border-border md:grid-cols-4"
            itemClassName="gap-3 border-b border-border py-8 pr-4 md:border-b-0"
            valueClassName="text-[clamp(3.4rem,2rem+5vw,8rem)] font-black leading-none tracking-[-0.06em] text-brand"
            labelClassName="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground"
          />
          <Reveal className="mt-10 flex flex-wrap items-center gap-4">
            <DownloadButton href={contact.cv} fileName={contact.cvFileName} />
            <Btn to="#work" kind="ghost" icon={<ArrowDownRight className="size-4" aria-hidden="true" />}>
              See the work
            </Btn>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */

function Work() {
  const cards: RevealCard[] = featuredProjects.map((p, i) => ({
    id: p.id,
    index: String(i + 1).padStart(2, "0"),
    title: shortTitle(p.title),
    description: p.tagline,
    image: p.img,
    imageAlt: `${p.title} screenshot`,
    href: `/${p.id}`,
    meta: `${p.kind} · ${p.year}`,
  }));

  return (
    <section id="work" className="relative pt-24 lg:pt-36">
      <div className="mx-auto grid max-w-[1700px] gap-10 px-5 sm:px-8 lg:grid-cols-[14rem_1fr] lg:px-12">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">(02) Selected work</p>
        <SplitReveal text="Peel through the deck." className="text-fluid-3xl font-semibold uppercase leading-[0.92] tracking-[-0.05em]" />
      </div>
      <StackScrollReveal cards={cards} />
      <AppShelf />
    </section>
  );
}

function Clients() {
  return (
    <section aria-label="Teams and products" className="border-y border-border py-10">
      <Marquee duration={45} gap="4rem">
        {clients.map((c) => (
          <span key={c.name} className="flex items-baseline gap-3 whitespace-nowrap">
            <span className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{c.name}</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{c.note}</span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}

/* ------------------------------------------------------------------------ */

function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-[1700px] px-5 py-24 sm:px-8 lg:px-12 lg:py-36">
      <div className="grid gap-10 lg:grid-cols-[14rem_1fr]">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">(03) Capabilities</p>
        <SplitReveal text="A toolkit for the whole product." className="text-fluid-3xl font-semibold uppercase leading-[0.92] tracking-[-0.05em]" />
      </div>
      <BentoGridShell className="mt-14">
        <Reveal amount={0.1} className="md:col-span-3"><ChatTile className="h-full" /></Reveal>
        <Reveal amount={0.1} delay={0.08} className="md:col-span-3"><IntegrationsTile className="h-full" /></Reveal>
        <Reveal amount={0.1} className="md:col-span-4"><PipelineTile className="h-full" /></Reveal>
        <Reveal amount={0.1} delay={0.08} className="md:col-span-2"><GaugeTile className="h-full" /></Reveal>
        <Reveal amount={0.1} className="md:col-span-2"><ChecklistTile className="h-full" /></Reveal>
        <Reveal amount={0.1} delay={0.06} className="md:col-span-2"><CommandTile className="h-full" /></Reveal>
        <Reveal amount={0.1} delay={0.12} className="md:col-span-2"><DeployTile className="h-full" /></Reveal>
      </BentoGridShell>
    </section>
  );
}

/* ------------------------------------------------------------------------ */

function ExperienceSection() {
  return (
    <section id="experience" className="border-t border-border py-24 lg:py-36">
      <div className="mx-auto mb-12 grid max-w-[1700px] gap-10 px-5 sm:px-8 lg:grid-cols-[14rem_1fr] lg:px-12">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">(04) Journey</p>
        <div>
          <SplitReveal text="Every release, in order." className="text-fluid-3xl font-semibold uppercase leading-[0.92] tracking-[-0.05em]" />
          <Reveal className="mt-4 max-w-md text-muted-foreground">Drag the ruler or use your arrow keys.</Reveal>
        </div>
      </div>
      <JourneyTimeline />
    </section>
  );
}

/* ------------------------------------------------------------------------ */

function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-[1700px] px-5 pb-32 pt-20 sm:px-8 lg:px-12 lg:pb-44">
      <div className="grid gap-10 lg:grid-cols-[14rem_1fr]">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">(05) Contact</p>
        <div className="grid gap-16 xl:grid-cols-[1fr_1.1fr]">
          <div>
            <SplitReveal text="Tell me about the project." className="text-fluid-3xl font-semibold uppercase leading-[0.92] tracking-[-0.05em]" />
            <Reveal delay={0.15} className="mt-10 space-y-3 text-fluid-lg">
              <a href={`mailto:${contact.email}`} className="block w-fit underline decoration-border underline-offset-[6px] hover:decoration-foreground">
                {contact.email}
              </a>
              <a href={contact.phoneHref} className="block w-fit text-muted-foreground hover:text-foreground">
                {contact.phone}
              </a>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */

function Footer() {
  const social = [
    { href: socials.github.url, label: "GitHub", icon: <GithubIcon className="size-4" /> },
    { href: socials.linkedin.url, label: "LinkedIn", icon: <LinkedinIcon className="size-4" /> },
    { href: socials.x.url, label: "X", icon: <XIcon className="size-4" /> },
  ];
  return (
    <footer className="sticky bottom-0 z-0 flex min-h-svh flex-col overflow-hidden bg-background">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-[radial-gradient(70%_80%_at_50%_100%,color-mix(in_oklch,var(--color-brand)_20%,transparent),transparent)]" />
      <div className="relative mx-auto flex w-full max-w-[1700px] flex-1 flex-col px-5 pb-24 pt-20 sm:px-8 lg:px-12">
        <div className="flex flex-1 flex-col justify-center py-10">
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <span className="size-1.5 rounded-full bg-brand" /> {person.availability}
          </p>
          <h2 className="mt-5 text-[clamp(3rem,1rem+8.4vw,10.5rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
            Got an idea?
            <span className="block text-brand">Let&apos;s build it.</span>
          </h2>
          <a
            href={`mailto:${contact.email}`}
            className="group mt-9 inline-flex w-fit max-w-full items-center gap-3 border-b border-border pb-2 text-[clamp(1.05rem,0.9rem+1vw,2rem)] font-medium tracking-tight transition-colors hover:border-brand hover:text-brand"
          >
            <span className="truncate">{contact.email}</span>
            <ArrowUpRight className="size-5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>
        <div className="flex flex-col gap-5 border-t border-border pt-6 text-sm md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {[["about", "About"], ["work", "Work"], ["skills", "Skills"], ["experience", "Journey"], ["contact", "Contact"]].map(([id, label]) => (
              <li key={id}>
                <ScrollLink to={`#${id}`} className="text-muted-foreground transition-colors hover:text-foreground">{label}</ScrollLink>
              </li>
            ))}
          </ul>
          <ul className="flex items-center gap-2">
            {social.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={l.label}
                  className="grid size-10 place-items-center rounded-full border border-border transition-colors hover:border-brand hover:text-brand"
                >
                  {l.icon}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground">© {new Date().getFullYear()} {person.name} · {person.location}</p>
        </div>
      </div>
    </footer>
  );
}
