"use client";

/**
 * Call-to-action buttons, built on SmoothUI:
 *  - "magnetic": leans toward the cursor, label scrambles on hover
 *  - "ghost":    same, outlined
 *  - "clip":     corner triangles spread apart on hover 
 */

import Link from "next/link";
import type { ReactNode } from "react";
import MagneticButton from "@/components/smoothui/magnetic-button";
import ClipCornersButton from "@/components/smoothui/clip-corners-button";
import ScrambleHover from "@/components/smoothui/scramble-hover";
import { cn } from "@/lib/utils";
import { ScrollLink } from "./scroll-link";
import { useScrollTo } from "./smooth-scroll";

/** Holds its width while the letters scramble, so the button never jitters. */
function Label({ children }: { children: string }) {
  return (
    <span className="relative inline-grid">
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {children}
      </span>
      <span className="col-start-1 row-start-1 overflow-hidden whitespace-nowrap">
        <ScrambleHover duration={420} speed={35}>
          {children}
        </ScrambleHover>
      </span>
    </span>
  );
}

type Props = {
  children: string;
  /** In-page target, e.g. "#work". */
  to?: string;
  href?: string;
  external?: boolean;
  kind?: "magnetic" | "ghost" | "clip";
  icon?: ReactNode;
  className?: string;
};

export function Btn({ children, to, href, external, kind = "magnetic", icon, className }: Props) {
  const scrollTo = useScrollTo();

  if (kind === "clip") {
    return (
      <ClipCornersButton
        className={className}
        href={to ?? href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        onClick={
          to
            ? (e) => {
                e.preventDefault();
                scrollTo(to);
              }
            : undefined
        }
      >
        <span className="flex items-center gap-2">
          <Label>{children}</Label>
          {icon}
        </span>
      </ClipCornersButton>
    );
  }

  const cls = cn(
    "h-12 gap-2.5 rounded-full px-6 text-sm font-medium",
    kind === "ghost" && "border border-border bg-background/60 text-foreground backdrop-blur hover:bg-muted",
    className,
  );
  const inner = (
    <>
      <Label>{children}</Label>
      {icon}
    </>
  );

  return (
    <MagneticButton asChild strength={0.35} variant={kind === "ghost" ? "link" : "default"} className={cn(cls, "hover:no-underline")}>
      {to ? (
        <ScrollLink to={to}>{inner}</ScrollLink>
      ) : external ? (
        <a href={href} target="_blank" rel="noreferrer">
          {inner}
        </a>
      ) : (
        <Link href={href ?? "#"}>{inner}</Link>
      )}
    </MagneticButton>
  );
}
