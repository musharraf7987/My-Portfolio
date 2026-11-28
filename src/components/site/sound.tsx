"use client";

/**
 * UI sound for the whole site, using the synthesised sounds in lib/sound.ts.
 *
 * One listener on the document covers every link, button, toggle and tab, so
 * components don't need wiring. Mouse plays on press for zero latency; touch
 * plays on click so that scrolling over a button stays silent.
 *
 * Override per element with data-sound="click | tick | toggle | none".
 */

import { useEffect, useSyncExternalStore } from "react";
import {
  isSoundMuted,
  playBounceSound,
  playClickSound,
  playTickSound,
  subscribeSoundMuted,
  toggleSoundMuted,
} from "@/lib/sound";
import { cn } from "@/lib/utils";
import { VolumeLevel2, VolumeMute } from "./icons";

type Kind = "click" | "tick" | "toggle";

export function playUiSound(kind: Kind) {
  if (kind === "toggle") playBounceSound(0.16);
  else if (kind === "tick") playTickSound(0.1);
  else playClickSound(0.17);
}

function soundFor(target: EventTarget | null): Kind | null {
  if (!(target instanceof Element)) return null;
  const tagged = target.closest<HTMLElement>("[data-sound]");
  if (tagged) {
    const v = tagged.dataset.sound;
    return v === "click" || v === "tick" || v === "toggle" ? v : null;
  }
  // The rope plays when it is actually pulled, not when it is grabbed.
  if (target.closest(".pullcord-knob")) return null;
  if (target.closest(".pts__toggle")) return "toggle";
  const el = target.closest<HTMLElement>('a,button,label,summary,[role="button"],[role="tab"],[role="radio"]');
  if (!el || el.matches(":disabled,[aria-disabled='true']")) return null;
  if (el.matches("label")) {
    const input = el.querySelector("input");
    return input && /radio|checkbox/.test(input.type) ? "tick" : null;
  }
  return el.matches('[role="tab"],[role="radio"]') ? "tick" : "click";
}

/** Mounted once, in app/providers. */
export function SoundEffects() {
  useEffect(() => {
    let pressedWithMouse = false;
    const onDown = (e: PointerEvent) => {
      pressedWithMouse = e.pointerType === "mouse";
      if (!pressedWithMouse || e.button !== 0) return;
      const kind = soundFor(e.target);
      if (kind) playUiSound(kind);
    };
    const onClick = (e: MouseEvent) => {
      // detail 0 is a keyboard press; anything else not played yet is touch or pen.
      if (pressedWithMouse && e.detail !== 0) return;
      const kind = soundFor(e.target);
      if (kind) playUiSound(kind);
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}

export function useSoundEnabled() {
  return !useSyncExternalStore(subscribeSoundMuted, isSoundMuted, () => false);
}

export function SoundToggle({ className }: { className?: string }) {
  const enabled = useSoundEnabled();
  const Icon = enabled ? VolumeLevel2 : VolumeMute;
  return (
    <button
      type="button"
      data-sound="none"
      aria-pressed={enabled}
      aria-label={enabled ? "Mute interface sounds" : "Turn interface sounds on"}
      title={enabled ? "Mute sounds" : "Turn sounds on"}
      onClick={() => {
        // Turning sound on answers with a sound, so you know it worked.
        if (!toggleSoundMuted()) playUiSound("toggle");
      }}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full text-zinc-500 transition-[color,background-color,transform] hover:bg-black/[0.05] hover:text-zinc-900 active:scale-95 dark:text-zinc-400 dark:hover:bg-white/[0.08] dark:hover:text-white",
        className,
      )}
    >
      <Icon key={enabled ? "on" : "off"} size={17} play />
    </button>
  );
}
