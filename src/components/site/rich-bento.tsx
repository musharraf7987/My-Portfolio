"use client";

/**
 * Live bento tiles assembled from ui/bento-platform, ui/bento-grid,
 * magnified-bento, conversation and the pinui theme switch. Every tile moves,
 * and every value comes from the real portfolio content.
 */

import dynamic from "next/dynamic";
import { Api, Bolt, Brush, Code, Data, Flask, Globe, GridBento as LayoutDashboard, GridWidget, LineGraph, Magnifier, PenNib, Smartphone, Translation } from "@/components/site/icons";
import {
  BentoCard,
  Checklist,
  Command,
  DeployFlow,
  Gauge,
  Inbox,
} from "@/components/ui/bento-platform";
import { BentoMarquee, Integrations, Notifications } from "@/components/ui/bento-grid";
import MagnifiedBento from "@/components/magnified-bento";
import { featuredProjects, projects, shortTitle, techStack } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { ChatLoop } from "./chat-loop";
import { ProcessPipeline } from "./showcase";
import { useSoundEnabled } from "./sound";
import { useTheme } from "./theme-provider";

const ThemeSwitch = dynamic(() => import("@/components/pinui/ThemeSwitch"), { ssr: false });

type TileProps = { className?: string; title?: string; description?: string };

const LENS_ROWS = [
  [
    { id: "react", icon: Code, label: "React & Next.js" },
    { id: "ts", icon: Code, label: "TypeScript" },
    { id: "state", icon: Bolt, label: "Redux · Zustand · React Query" },
    { id: "tailwind", icon: Brush, label: "Tailwind · shadcn/ui · MUI" },
    { id: "seo", icon: Magnifier, label: "Technical SEO" },
  ],
  [
    { id: "rn", icon: Smartphone, label: "React Native & Expo" },
    { id: "flutter", icon: Smartphone, label: "Flutter & Dart" },
    { id: "figma", icon: PenNib, label: "Figma to code" },
    { id: "dash", icon: GridWidget, label: "Dashboards & charts" },
    { id: "i18n", icon: Translation, label: "i18n & RTL" },
  ],
  [
    { id: "api", icon: Api, label: "REST APIs & Express" },
    { id: "db", icon: Data, label: "MongoDB & SQL" },
    { id: "test", icon: Flask, label: "Jest · RTL · Cypress" },
    { id: "perf", icon: LineGraph, label: "Core Web Vitals" },
    { id: "git", icon: Code, label: "GitHub · Bitbucket" },
  ],
];

export function LensTile({ className, title = "Drag the lens", description = "Everything I reach for, from the first component to the last Lighthouse pass." }: TileProps) {
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={<MagnifiedBento rows={LENS_ROWS} bare />}
    />
  );
}

export function ChatTile({ className, title = "Ask me anything", description = "The questions clients bring, and where I have already answered them." }: TileProps) {
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={<ChatLoop className="h-80 w-full max-w-md px-6 pb-16 pt-6" />}
    />
  );
}

export function GaugeTile({ className, title = "Shipped, not sketched", description = "Web platforms, mobile apps, dashboards and marketing sites." }: TileProps) {
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={<Gauge value={projects.length} max={projects.length} unit="" label="products shipped" />}
    />
  );
}

const CHECKS = [
  { label: "Types check", done: true },
  { label: "Unit tests pass", done: true },
  { label: "Keyboard + screen reader", done: true },
  { label: "Responsive on real devices", done: true },
  { label: "Ready to ship" },
];

export function ChecklistTile({ className, title = "Nothing ships unchecked", description = "Jest, React Testing Library and Cypress before a release goes out." }: TileProps) {
  return <BentoCard className={className} title={title} description={description} visual={<Checklist items={CHECKS} />} />;
}

const ACTIONS = [
  { label: "Build a web platform", shortcut: "W", icon: Globe },
  { label: "Ship a mobile app", shortcut: "M", icon: Smartphone },
  { label: "Design a dashboard", shortcut: "D", icon: LayoutDashboard },
];

export function CommandTile({ className, title = "What do you need?", description = "Web, mobile or the dashboard that connects them." }: TileProps) {
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={<Command query="build" heading="Musharraf can" items={ACTIONS} />}
    />
  );
}

const BEAMS = [
  { label: "Web", color: "#4285F4" },
  { label: "iOS", color: "#8E8E93" },
  { label: "Android", color: "#34A853" },
  { label: "APIs", color: "#F59E0B" },
  { label: "Data", color: "#A855F7" },
];

export function IntegrationsTile({ className, title = "One engineer, every surface", description = "Your idea goes in. Web, iOS, Android and the APIs behind them come out." }: TileProps) {
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={<Integrations className="h-72 p-6" beams={BEAMS} source="You" hub="UM" />}
    />
  );
}

const ALERTS = projects
  .filter((p) => p.isMobile)
  .map((p) => ({
    name: shortTitle(p.title),
    description: p.kind,
    time: p.year.split("–")[0],
    icon: shortTitle(p.title).slice(0, 1),
    color: "#3f3f46",
  }));

export function AlertsTile({ className, title = "Mobile, for real", description = "React Native apps with push, maps, payments and offline." }: TileProps) {
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={<Notifications className="h-72 scale-90 border-none" items={ALERTS} />}
    />
  );
}

const INBOX_ITEMS = featuredProjects.slice(0, 5).map((p) => ({
  title: `${shortTitle(p.title)} shipped`,
  author: p.kind,
  time: p.year.split("–")[0],
}));

export function InboxTile({ className, title = "Recently shipped", description = "A running log of what went live." }: TileProps) {
  const web = projects.filter((p) => !p.isMobile).length;
  const mobile = projects.length - web;
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={
        <Inbox
          title="Shipped"
          tabs={[
            { label: "All", count: projects.length },
            { label: "Web", count: web },
            { label: "Mobile", count: mobile },
          ]}
          items={INBOX_ITEMS}
        />
      }
    />
  );
}

export function DeployTile({ className, title = "Push and it's live", description = "Preview, checks and deploy, in order, on every change." }: TileProps) {
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={<DeployFlow url="www.kavengo.com" command="next build && deploy" />}
    />
  );
}

export function StackTile({ className, title = "The everyday kit", description = "Hover to pause and read it." }: TileProps) {
  const half = Math.ceil(techStack.length / 2);
  const Row = ({ items }: { items: string[] }) => (
    <BentoMarquee pauseOnHover className="w-full">
      {items.map((t) => (
        <span key={t} className="rounded-xl border border-foreground/10 bg-foreground/[0.03] px-4 py-3 text-sm whitespace-nowrap">
          {t}
        </span>
      ))}
    </BentoMarquee>
  );
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={
        <div className="flex w-full flex-col gap-3 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
          <Row items={techStack.slice(0, half)} />
          <Row items={techStack.slice(half)} />
        </div>
      }
    />
  );
}

export function ThemeLabTile({ className, title = "Pick how the lights change", description = "Droplet, rain or Diwali. It really switches the whole site." }: TileProps) {
  const { theme, setTheme } = useTheme();
  const sound = useSoundEnabled();
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={
        <div className="absolute inset-0">
          <ThemeSwitch fill theme={theme} onThemeChange={setTheme} sound={sound} />
        </div>
      }
    />
  );
}

export function PipelineTile({ className, title = "From brief to production", description = "One design, two platforms, one clean release." }: TileProps) {
  return (
    <BentoCard
      className={className}
      title={title}
      description={description}
      visual={<ProcessPipeline className="w-full max-w-full overflow-hidden px-4 pb-6 pt-4" />}
    />
  );
}

/** Grid wrapper that sets the tiles' accent variables from the option's brand colour. */
export function BentoGridShell({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("bento-vars grid w-full grid-cols-1 gap-4 md:grid-cols-6 [&>*]:min-w-0", className)}>{children}</div>;
}
