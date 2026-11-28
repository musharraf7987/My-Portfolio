"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { useScrollTo } from "./smooth-scroll";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** `#id` (in-page) or a number (px). */
  to: string;
  offset?: number;
};

/**
 * In-page anchor that scrolls with Lenis. Keeps a real `href` so it works
 * without JS, can be opened in a new tab, and is announced as a link.
 */
export function ScrollLink({ to, offset = 0, onClick, children, ...rest }: Props) {
  const scrollTo = useScrollTo();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    scrollTo(to === "#top" ? 0 : to, offset);
    if (to.startsWith("#") && to !== "#top") {
      history.replaceState(null, "", to);
      // Move focus for keyboard + screen-reader users once we arrive.
      const el = document.querySelector<HTMLElement>(to);
      if (el) {
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
        window.setTimeout(() => el.focus({ preventScroll: true }), 900);
      }
    }
  };
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  );
}
