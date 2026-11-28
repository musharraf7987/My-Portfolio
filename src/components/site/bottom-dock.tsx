"use client";

/**
 * The one navigation for both options: a dock stuck to the bottom of the
 * viewport, built from ui/DarkModeMobileNavbarShowcase (shared-layout active
 * pill, spring tooltip) and wired to Lenis + the section in view.
 *
 * variant:
 *  - "icons":  icons with a spring tooltip        Option 2
 *  - "morph":  icons, the active one opens a label Option 1
 *  - "labels": text only (no icons)
 */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Briefcase, Home as House, JourneyMap, Layers, Mail, Avatar as User } from "@/components/site/icons";
import { SPRING_LAYOUT, SPRING_PRESS } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { ScrollLink } from "./scroll-link";
import { SoundToggle } from "./sound";
import { ThemeToggle } from "./theme-toggle";
import { useActiveSection } from "./use-active-section";

const ITEMS = [
  { id: "top", label: "Home", icon: House },
  { id: "about", label: "About", icon: User },
  { id: "work", label: "Work", icon: Briefcase },
  { id: "skills", label: "Skills", icon: Layers },
  { id: "experience", label: "Journey", icon: JourneyMap },
  { id: "contact", label: "Contact", icon: Mail },
];
const IDS = ITEMS.filter((i) => i.id !== "top").map((i) => i.id);

export function BottomDock({
  option,
  variant,
  themeToggle = true,
}: {
  option: 1 | 2;
  variant: "labels" | "icons" | "morph";
  /** Option 1 uses the pull cord instead. */
  themeToggle?: boolean;
}) {
  const active = useActiveSection(IDS) ?? "top";
  const [hovered, setHovered] = useState<string | null>(null);
  const rail = useRef<HTMLElement>(null);

  // On phones the links are a swipeable rail: keep the active one in view.
  useEffect(() => {
    const el = rail.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    const link = el.querySelector<HTMLElement>('[aria-current="true"]');
    if (!link) return;
    const a = el.getBoundingClientRect();
    const b = link.getBoundingClientRect();
    el.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2), behavior: "smooth" });
  }, [active]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(0.875rem,env(safe-area-inset-bottom))] z-[65] flex justify-center px-2">
      <motion.div
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.25 }}
        className="pointer-events-auto flex max-w-full items-center gap-1 rounded-full border border-black/[0.08] bg-white/85 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:p-2 dark:border-white/12 dark:bg-[#141414]/85 dark:shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
      >
        <nav
          ref={rail}
          aria-label="Sections"
          data-lenis-prevent
          onMouseLeave={() => setHovered(null)}
          className="min-w-0 rounded-full max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex w-max items-center gap-0.5 sm:gap-1">
            {ITEMS.map((item) => {
              const isActive = active === item.id;
              const isHovered = hovered === item.id;
              const Icon = item.icon;
              const showText = variant === "labels" || (variant === "morph" && isActive);
              return (
                <li key={item.id}>
                  <ScrollLink
                    to={`#${item.id}`}
                    aria-label={item.label}
                    aria-current={isActive ? "true" : undefined}
                    onMouseEnter={() => setHovered(item.id)}
                    className={cn(
                      "relative flex h-10 min-w-9 items-center justify-center rounded-full select-none [-webkit-tap-highlight-color:transparent] sm:h-11 sm:min-w-11",
                      variant === "labels" && "px-2.5 sm:px-4",
                      variant === "morph" && isActive && "sm:px-4",
                    )}
                  >
                    {variant === "icons" && (
                      <AnimatePresence>
                        {isHovered && (
                          <motion.span
                            initial={{ opacity: 0, y: 6, scale: 0.85 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.85 }}
                            transition={{ type: "spring", stiffness: 500, damping: 28 }}
                            className="pointer-events-none absolute -top-11 left-1/2 z-30 -translate-x-1/2 rounded-lg bg-white px-3 py-1.5 text-[11px] font-medium whitespace-nowrap text-zinc-900 shadow-[0_4px_16px_rgba(0,0,0,0.18)] ring-1 ring-black/5 dark:bg-[#252030] dark:text-white dark:ring-white/10"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    )}
                    {!isActive && (
                      <motion.span
                        className="absolute inset-0 rounded-full bg-black/[0.05] dark:bg-white/[0.08]"
                        initial={false}
                        animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.7 }}
                        transition={SPRING_PRESS}
                      />
                    )}
                    {isActive && (
                      <motion.span
                        layoutId={`dock-active-${option}`}
                        className="absolute inset-0 rounded-full bg-zinc-900 dark:bg-white"
                        transition={SPRING_LAYOUT}
                      />
                    )}
                    <span
                      className={cn(
                        "relative z-10 flex items-center gap-2 transition-colors duration-200",
                        isActive ? "text-white dark:text-black" : "text-zinc-500 dark:text-zinc-400",
                      )}
                    >
                      {variant !== "labels" && (
                        <Icon
                          size={18}
                          play={isActive}
                          aria-hidden="true"
                        />
                      )}
                      {showText && (
                        <motion.span
                          initial={variant === "morph" ? { opacity: 0, x: -4 } : false}
                          animate={{ opacity: 1, x: 0 }}
                          className={cn(
                            "text-sm font-medium whitespace-nowrap",
                            variant !== "labels" && "hidden sm:inline",
                          )}
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </span>
                  </ScrollLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <span aria-hidden="true" className="mx-0.5 h-6 w-px shrink-0 bg-black/10 sm:mx-1 dark:bg-white/12" />

        {themeToggle && <ThemeToggle size="sm" className="size-9 rounded-full border-transparent bg-transparent" />}

        <SoundToggle />
      </motion.div>
    </div>
  );
}
