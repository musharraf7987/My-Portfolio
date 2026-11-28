"use client";

import SwitchButton from "@/components/kokonutui/switch-button";
import { useTheme } from "./theme-provider";

/** The one theme toggle used everywhere: kokonutui SwitchButton + circular View-Transition reveal. */
export function ThemeToggle({
  showLabel = false,
  size = "default",
  className,
}: {
  showLabel?: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
}) {
  const { theme, mounted, setTheme } = useTheme();
  return (
    <SwitchButton
      data-sound="toggle"
      className={className}
      size={size}
      showLabel={showLabel}
      theme={mounted ? theme : undefined}
      onThemeChange={setTheme}
    />
  );
}
