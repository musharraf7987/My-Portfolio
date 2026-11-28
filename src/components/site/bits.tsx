"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "@/components/site/icons";
import { cn } from "@/lib/utils";

/** "01 — About" style eyebrow used across options. */
export function Eyebrow({ index, children, className }: { index?: string; children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground", className)}>
      {index && <span className="tabular-nums text-foreground">{index}</span>}
      {index && <span aria-hidden="true" className="h-px w-8 bg-border" />}
      <span>{children}</span>
    </p>
  );
}

/** Small tech chip. */
export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border border-border px-3 py-1 text-xs text-muted-foreground", className)}>
      {children}
    </span>
  );
}

/** Text link with an arrow that nudges on hover. */
export function ArrowLink({
  href,
  children,
  className,
  external,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
}) {
  const cls = cn("group inline-flex items-center gap-1.5 text-sm font-medium", className);
  const inner = (
    <>
      <span className="underline decoration-border underline-offset-[6px] transition-[text-decoration-color] duration-300 group-hover:decoration-foreground">
        {children}
      </span>
      <ArrowUpRight
        className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}
