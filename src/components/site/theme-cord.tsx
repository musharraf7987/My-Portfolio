"use client";

import { useCallback } from "react";
import { PullCord } from "pullcord";
import "pullcord/pullcord.css";
import { revealFrom } from "@/components/kokonutui/switch-button";
import { playUiSound } from "./sound";
import { useTheme } from "./theme-provider";

/** Pull the rope: the new theme spreads from the top right. */
export function ThemeCord() {
  const { theme, setTheme } = useTheme();
  const onPull = useCallback(() => {
    playUiSound("toggle");
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    const origin = {
      getBoundingClientRect: () => new DOMRect(window.innerWidth - 40, 150, 0, 0),
    };
    revealFrom(origin, () => setTheme(next));
  }, [setTheme]);
  return <PullCord className="pullcord-site" onPull={onPull} pulled={theme === "light"} ariaLabel="Pull to change the theme" />;
}
