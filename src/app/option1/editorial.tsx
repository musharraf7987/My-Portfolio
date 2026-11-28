"use client";

/**
 * OPTION 1: "Editorial"
 * Calm and typographic. A clear promise over a living gradient folds away under
 * the page, projects read like a spread, the beam draws every release, skills
 * are glowing live tiles, and contact sits beside a working desk computer.
 */

import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight, Mail, Phone } from "@/components/site/icons";
import {
  clients,
  contact,
  featuredProjects,
  moreProjects,
  person,
  projects,
  shortTitle,
  skillGroups,
  socials,
} from "@/content/portfolio";
import { BottomDock } from "@/components/site/bottom-dock";
import { Btn } from "@/components/site/buttons";
import { StatList } from "@/components/site/count-up";
import { ContactForm } from "@/components/site/contact-form";
import { Elsewhere } from "@/components/site/showcase";
import { JourneyTimeline } from "@/components/site/journey-timeline";
import { ThemeCord } from "@/components/site/theme-cord";
import { useSoundEnabled } from "@/components/site/sound";
import { useTheme } from "@/components/site/theme-provider";
import { Marquee, Reveal, ScrollFillText, ScrollProgress, SplitReveal } from "@/components/site/motion";
import { ArrowLink, Chip, Eyebrow } from "@/components/site/bits";
import { GithubIcon, LinkedinIcon } from "@/components/site/brand-icons";
import {
  AlertsTile,
  BentoGridShell,
  ChecklistTile,
  CommandTile,
  IntegrationsTile,
  LensTile,
  StackTile,
} from "@/components/site/rich-bento";
import HeroCoverReveal from "@/components/pixel-perfect/hero-cover-reveal";
import StackingCardsParallax, { type StackCard } from "@/components/pixel-perfect/stacking-cards-parallax";
import { StickyScroll } from "@/components/ui/sticky-scroll-reveal";
import GlowHover from "@/components/ui/glow-hover-card";
import KineticReelText from "@/components/ui/KineticReelText";
import ShinyText from "@/components/ui/shiny-text";
import DownloadButton from "@/components/ui/download-button";
import { CinematicFooter } from "@/components/ui/motion-footer";

const AnimatedGradient = dynamic(() => import("@/components/ui/animated-gradient"), { ssr: false });
const DeskComputer = dynamic(() => import("@/components/pinui/DeskComputer"), { ssr: false });

export function Editorial() {
  return (
    <div data-option="1" className="relative">
      <ScrollProgress />
      <ThemeCord />
      <BottomDock option={1} variant="morph" themeToggle={false} />
      <main id="main">
        <HeroCoverReveal id="top" blur={false} hero={<Hero />}>
          <div className="relative rounded-t-[clamp(1.5rem,4vw,3.5rem)] bg-background shadow-[0_-30px_80px_-30px_rgb(0_0_0/0.4)]">
            <About />
            <Clients />
            <Work />
            <ExperienceSection />
            <Skills />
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
    <section className="relative isolate flex h-full flex-col overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <AnimatedGradient config={{ preset: "Prism", speed: 18 }} noise={{ opacity: 0.35 }} />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_0%_100%,var(--background)_20%,transparent_70%)] opacity-90"
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[50%] bg-linear-to-t from-background via-background/70 to-transparent" />
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 -z-10" />

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-end px-5 pb-28 pt-16 sm:px-8 lg:px-12">
        <p className="mb-6 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {person.name} · {person.role}
        </p>
        <h1 className="font-serif text-[clamp(3.3rem,1rem+10vw,13rem)] leading-[0.88] tracking-[-0.03em]">
          <SplitReveal as="span" immediate text="I make software" className="block" delay={0.1} stagger={0.05} />
          <SplitReveal as="span" immediate text="feel alive." className="block italic text-foreground/85" delay={0.25} />
        </h1>
        <Reveal delay={0.6} y={16} amount={0} className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <p className="max-w-md text-fluid-lg leading-snug text-muted-foreground">
            {projects.length} products shipped across web, iOS and Android.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Btn to="#work" icon={<ArrowDown className="size-4" aria-hidden="true" />}>
              See the work
            </Btn>
            <Btn to="#contact" kind="ghost">
              Get in touch
            </Btn>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */

function About() {
  return (
    <section id="about" className="mx-auto max-w-[1600px] px-5 py-28 sm:px-8 lg:px-12 lg:py-40">
      <Eyebrow index="01">About</Eyebrow>
      <ScrollFillText
        as="p"
        text={person.short}
        highlight={["fast,", "polished"]}
        className="mt-10 max-w-[24ch] font-serif text-fluid-3xl leading-[1.04] tracking-[-0.01em]"
      />
      <div className="mt-16 grid items-center gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-24">
        <Reveal>
          <KineticReelText
            prefix="I build"
            items={person.reel}
            interval={2000}
            textClassName="text-[clamp(1.7rem,1.2rem+1.9vw,3.2rem)]"
            prefixClassName="font-serif italic font-normal"
            rowHeight={58}
            viewportHeight={160}
            reelWidthClassName="w-[min(60vw,430px)]"
          />
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <DownloadButton href={contact.cv} fileName={contact.cvFileName} />
            <ArrowLink href={socials.linkedin.url} external>
              LinkedIn
            </ArrowLink>
          </div>
        </Reveal>
        <StatList
          className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border"
          itemClassName="justify-end gap-6 bg-background p-6 sm:p-8"
          labelClassName="text-sm text-muted-foreground"
          valueClassName="font-serif text-fluid-3xl leading-none"
        />
      </div>
    </section>
  );
}

function Clients() {
  return (
    <section aria-label="Teams and products" className="border-y border-border py-10">
      <Marquee duration={45} gap="4rem">
        {clients.map((c) => (
          <span key={c.name} className="flex items-baseline gap-3 whitespace-nowrap">
            <span className="font-serif text-4xl italic sm:text-5xl">{c.name}</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{c.note}</span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}

/* ------------------------------------------------------------------------ */

function Work() {
  const items = featuredProjects.map((p, i) => ({
    eyebrow: `${String(i + 1).padStart(2, "0")} · ${p.kind} · ${p.year}`,
    title: shortTitle(p.title),
    description: p.tagline,
    footer: (
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-1.5">
          {p.stack.slice(0, 4).map((t) => (
            <Chip key={t}>{t}</Chip>
          ))}
        </div>
        <ArrowLink href={`/${p.id}`}>Read the case study</ArrowLink>
      </div>
    ),
    content: (
      <div className="relative h-full min-h-[240px] w-full">
        <Image src={p.img} alt={`${p.title} screenshot`} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover object-top" />
      </div>
    ),
  }));

  const archive: StackCard[] = moreProjects.map((p) => ({
    id: p.id,
    title: shortTitle(p.title),
    description: p.tagline,
    image: p.img,
    imageAlt: `${p.title} screenshot`,
    href: `/${p.id}`,
    meta: `${p.kind} · ${p.year}`,
    tags: p.stack,
    tone: p.tone,
  }));

  return (
    <section id="work" className="py-28 lg:py-40">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <Eyebrow index="02">Selected work</Eyebrow>
        <SplitReveal text="Products people actually use, end to end." className="mt-8 max-w-[30ch] font-serif text-fluid-3xl leading-[0.98]" />
        <StickyScroll content={items} className="mt-16 lg:mt-8" />
      </div>
      <div className="mx-auto mt-24 max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <h3 className="font-serif text-fluid-2xl">Also shipped</h3>
      </div>
      <StackingCardsParallax cards={archive} />
    </section>
  );
}

/* ------------------------------------------------------------------------ */

/** Drag-ruler journey: every job and project start as its own stop. */
function ExperienceSection() {
  return (
    <section id="experience" className="relative py-28 lg:py-40">
      <div className="mx-auto mb-12 max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <Eyebrow index="03">Journey</Eyebrow>
        <SplitReveal
          text="Every release, in order."
          className="mt-8 max-w-[32ch] font-serif text-fluid-3xl leading-[0.98]"
        />
        <Reveal className="mt-4 max-w-md text-muted-foreground">
          Drag the ruler or use your arrow keys.
        </Reveal>
      </div>
      <JourneyTimeline />
    </section>
  );
}

/* ------------------------------------------------------------------------ */

/** Each capability is a live tile; the glow runs over all of them together. */
function Skills() {
  const group = (id: string) => skillGroups.find((g) => g.id === id)!;
  const tile = (id: string, title: string, description: string, span: string, node: React.ReactElement) => ({
    id,
    element: <div className={`min-w-0 rounded-3xl ${span}`}>{node}</div>,
    overlay: <div className={`rounded-3xl border ${span}`} />,
    title,
    description,
  });
  const items = [
    tile("frontend", "", "", "md:col-span-2", <CommandTile className="h-full" title={group("frontend").title} description={group("frontend").blurb} />),
    tile("design", "", "", "md:col-span-4", <LensTile className="h-full" title={group("design").title} description={group("design").blurb} />),
    tile("mobile", "", "", "md:col-span-3", <AlertsTile className="h-full" title={group("mobile").title} description={group("mobile").blurb} />),
    tile("data", "", "", "md:col-span-3", <IntegrationsTile className="h-full" title={group("data").title} description={group("data").blurb} />),
    tile("testing", "", "", "md:col-span-2", <ChecklistTile className="h-full" title={group("testing").title} description={group("testing").blurb} />),
    tile("seo", "", "", "md:col-span-4", <StackTile className="h-full" title="The everyday kit" description={group("seo").blurb} />),
  ].map(({ id, element, overlay }) => ({ id, element, overlay }));

  return (
    <section id="skills" className="mx-auto max-w-[1600px] px-5 py-28 sm:px-8 lg:px-12 lg:py-40">
      <Eyebrow index="04">Capabilities</Eyebrow>
      <SplitReveal text="Design sense, engineering discipline." className="mt-8 max-w-[32ch] font-serif text-fluid-3xl leading-[0.98]" />
      <Reveal className="mt-16" amount={0.05}>
        <BentoGridShell className="!block">
          <GlowHover items={items} className="grid grid-cols-1 gap-4 md:grid-cols-6" maskSize={420} glowIntensity={0.1} />
        </BentoGridShell>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------------ */

function Contact() {
  const { theme } = useTheme();
  const sound = useSoundEnabled();
  return (
    <section id="contact" className="mx-auto max-w-[1600px] px-5 py-28 sm:px-8 lg:px-12 lg:py-40">
      <Eyebrow index="05">Contact</Eyebrow>
      <h2 className="mt-8">
        <ShinyText text={person.availability} as="span" duration={3} delay={0.8} className="font-serif text-fluid-3xl leading-[0.98] tracking-[-0.02em]" />
      </h2>
      <div className="mt-14 grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] [&>*]:min-w-0">
        <Reveal y={40} amount={0.1} className="overflow-hidden rounded-3xl border border-border">
          <DeskComputer theme={theme} sound={sound} />
        </Reveal>
        <Reveal delay={0.1} amount={0.1} className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <ContactForm />
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-6 text-sm">
            <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 hover:text-brand">
              <Mail className="size-4" aria-hidden="true" /> {contact.email}
            </a>
            <a href={contact.phoneHref} className="inline-flex items-center gap-2 hover:text-brand">
              <Phone className="size-4" aria-hidden="true" /> {contact.phone}
            </a>
            <a href={contact.whatsapp} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-brand">
              <ArrowUpRight className="size-4" aria-hidden="true" /> WhatsApp
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */

function Footer() {
  return (
    <CinematicFooter
      giantText={person.firstName.toUpperCase()}
      heading="Let's make it inevitable."
      headingClassName="font-serif font-normal tracking-[-0.02em]"
      marquee={["React", "Next.js", "React Native", "TypeScript", "Design to code", "Shipped on time"]}
      primaryLinks={[
        { label: "Email me", href: `mailto:${contact.email}`, icon: <Mail className="size-5" /> },
        { label: "LinkedIn", href: socials.linkedin.url, icon: <LinkedinIcon className="size-5" />, external: true },
        { label: "GitHub", href: socials.github.url, icon: <GithubIcon className="size-5" />, external: true },
      ]}
      secondaryLinks={[
        { label: "X / Twitter", href: socials.x.url, external: true },
        { label: "WhatsApp", href: contact.whatsapp, external: true },
        { label: "Download CV", href: contact.cv, external: true },
      ]}
      copyright={`© ${new Date().getFullYear()} ${person.name}`}
      creditName={person.firstName}
    />
  );
}
