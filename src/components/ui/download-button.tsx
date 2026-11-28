"use client";

/**
 * ui/download-button, ported off styled-components.
 * A real <a download> — the file downloads on the first click while the
 * ring animation plays; afterwards it becomes an "Open" link to the PDF.
 */

import { useEffect, useState } from "react";
import "./download-button.css";

type State = "idle" | "running" | "done";

export default function DownloadButton({
  href,
  fileName,
  label = "Download CV",
  doneLabel = "Open CV",
  className,
}: {
  href: string;
  fileName?: string;
  label?: string;
  doneLabel?: string;
  className?: string;
}) {
  const [state, setState] = useState<State>("idle");

  useEffect(() => {
    if (state !== "running") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => setState("done"), reduce ? 0 : 3700);
    return () => window.clearTimeout(t);
  }, [state]);

  const done = state === "done";

  return (
    <span className={`dlb ${className ?? ""}`} data-state={state}>
      <a
        className="dlb__label"
        href={href}
        download={done ? undefined : (fileName ?? true)}
        target={done ? "_blank" : undefined}
        rel={done ? "noreferrer" : undefined}
        aria-label={done ? `${doneLabel} (opens in a new tab)` : label}
        onClick={(e) => {
          if (state === "running") e.preventDefault();
          else if (state === "idle") setState("running");
        }}
      >
        <span className="dlb__circle" aria-hidden="true">
          <svg className="dlb__icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 19V5m0 14-4-4m4 4 4-4" />
          </svg>
          <span className="dlb__square" />
        </span>
        <span className="dlb__title dlb__title--idle">{label}</span>
        <span className="dlb__title dlb__title--done">{doneLabel} ↗</span>
      </a>
    </span>
  );
}
