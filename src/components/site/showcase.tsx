"use client";

/** Shared showcase blocks: social cards and the how-I-work flow. */

import dynamic from "next/dynamic";
import { SocialCards } from "./socials";
import { Reveal } from "./motion";
import { cn } from "@/lib/utils";

const Pipeline = dynamic(() => import("@/components/reactbits/pipeline"), { ssr: false });
/** The GitHub / LinkedIn / X cards, given a stage of their own. */
export function Elsewhere({ className, headingClassName, heading = "Find me online" }: { className?: string; headingClassName?: string; heading?: string }) {
  return (
    <section aria-label="Social profiles" className={cn("mx-auto max-w-[1600px] px-5 pb-10 pt-44 text-center sm:px-8 lg:px-12", className)}>
      <Reveal>
        <p className={cn("mb-8 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground", headingClassName)}>{heading}</p>
        <SocialCards
          className="justify-center gap-x-14"
          labelClassName="!text-[clamp(1.2rem,1rem+1vw,2rem)]"
          linkClassName="!text-[clamp(1.2rem,1rem+1vw,2rem)]"
        />
      </Reveal>
    </section>
  );
}

const NODES = [
  { id: "brief", title: "Brief", description: "What are we solving", status: "Scope agreed", icon: "chat" },
  { id: "design", title: "Design", description: "Figma, then feel", status: "Screens signed off", icon: "sparkles" },
  { id: "web", title: "Web", description: "Next.js + TypeScript", status: "Preview live", icon: "globe" },
  { id: "mobile", title: "Mobile", description: "React Native", status: "Build on device", icon: "code" },
  { id: "ship", title: "Ship", description: "Tested and deployed", status: "In production", icon: "bolt" },
];
const EDGES = [
  ["brief", "design"],
  ["design", "web"],
  ["design", "mobile"],
  ["web", "ship"],
  ["mobile", "ship"],
];

export function ProcessPipeline({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Pipeline nodes={NODES} edges={EDGES} accentColor="var(--color-brand)" nodeWidth={176} />
    </div>
  );
}
