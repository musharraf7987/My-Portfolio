"use client";

/**
 * A scroll-driven footer reveal — the footer sits pinned in place while the content above slides up to uncover it. Pure CSS sticky, no JS.
 */

import type { ReactNode } from "react";

const STAGE_H = "h-[max(70svh,560px)]";

const FooterReveal = ({
  panel,
  footer,
  panelClassName = "bg-foreground text-background",
}: {
  panel?: ReactNode;
  footer?: ReactNode;
  panelClassName?: string;
}) => {
  return (
    <div className="relative w-full">
      <div className={`relative z-10 min-h-svh rounded-b-[clamp(1.5rem,4vw,3.5rem)] shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)] ${panelClassName}`}>
        {panel ?? (
          <span className="absolute inset-0 grid place-items-center text-2xl font-bold">
            Content
          </span>
        )}
      </div>

      <div className={`sticky bottom-0 z-0 overflow-hidden ${STAGE_H}`}>
        {footer ?? (
          <div className="grid h-full place-items-center bg-background text-2xl font-bold">
            Footer
          </div>
        )}
      </div>
    </div>
  );
};

export default FooterReveal;
