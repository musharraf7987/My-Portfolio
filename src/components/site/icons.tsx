"use client";

/**
 * Every icon in the app: the Lordicon set from gaylord-icons.
 *
 * The raw components are wrapped so that they behave like normal UI icons:
 *  - Colour follows `currentColor`, so theme switches and active states repaint
 *    instantly (see `.lord-icon` in globals.css). The package's `color` prop is
 *    fixed at mount, so it is not used.
 *  - Hovering or focusing the parent link/button plays the icon, not just the
 *    few pixels of the icon itself.
 *  - Each icon's animation is code-split and only loads near the viewport.
 *  - `still` renders a cached static frame: for places that repeat many icons.
 *  - Reduced motion: icons stay still.
 *
 * Brands (GitHub, LinkedIn, X, WhatsApp) are not in the set: see brand-icons.tsx.
 */

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
} from "react";
import { createRoot } from "react-dom/client";
import { cn } from "@/lib/utils";

type Raw = ComponentType<{ size?: number | string; state?: string }>;
type Loader = () => Promise<{ default: Raw }>;

export type IconProps = {
  className?: string;
  style?: CSSProperties;
  size?: number | string;
  /** Accepted for convenience; Lordicon strokes are part of the artwork. */
  strokeWidth?: number;
  /** Accessible name. Without it the icon is decorative. */
  title?: string;
  /** A named Lordicon state, e.g. "loop-spin". */
  state?: string;
  /** Keep playing while true (use with a `loop-*` state). */
  playing?: boolean;
  /** Plays once each time this becomes true. */
  play?: boolean;
  /** Render a cached static frame instead of a live player. */
  still?: boolean;
  "aria-hidden"?: boolean | "true" | "false";
};

export type IconComponent = ComponentType<IconProps>;

const loaded = new Map<string, Raw>();
const stills = new Map<string, Promise<string>>();

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/** Renders an icon once offscreen and keeps its SVG, so repeats cost nothing. */
function stillOf(name: string, load: Loader) {
  let job = stills.get(name);
  if (!job) {
    job = (async () => {
      const { default: Comp } = await load();
      const box = document.createElement("div");
      box.style.cssText = "position:fixed;left:-9999px;top:0;width:48px;height:48px;pointer-events:none";
      document.body.appendChild(box);
      const root = createRoot(box);
      root.render(<Comp size={48} />);
      // Lottie builds the tree first and paints it a little later: wait for real paint.
      const painted = () =>
        [...box.querySelectorAll<SVGGraphicsElement>('svg [fill^="rgb("], svg [stroke^="rgb("]')].some((el) => {
          const d = el.getAttribute("d");
          return !!d && d !== "M0 0" && el.getBBox().width > 0;
        });
      let svg: SVGElement | null = null;
      for (let i = 0; i < 60 && !painted(); i++) await nextFrame();
      await nextFrame();
      svg = box.querySelector("svg");
      const html = svg?.outerHTML ?? "";
      root.unmount();
      box.remove();
      return html;
    })().catch(() => "");
    stills.set(name, job);
  }
  return job;
}

function LordIcon({
  name,
  load,
  className,
  style,
  size,
  title,
  state,
  playing,
  play,
  still,
  "aria-hidden": ariaHidden,
}: IconProps & { name: string; load: Loader }) {
  const host = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  const [Comp, setComp] = useState<Raw | null>(null);
  const [svg, setSvg] = useState("");

  // Load only when close to the viewport.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: still ? "1400px" : "300px" },
    );
    // Marquee rows clip most of their icons: watch the whole group instead.
    io.observe(el.closest("[data-icon-scope]") ?? el);
    return () => io.disconnect();
  }, [still]);

  useEffect(() => {
    if (!near) return;
    let alive = true;
    if (still) {
      stillOf(name, load).then((html) => alive && setSvg(html));
    } else if (loaded.has(name)) {
      setComp(() => loaded.get(name)!);
    } else {
      load().then((m) => {
        loaded.set(name, m.default);
        if (alive) setComp(() => m.default);
      });
    }
    return () => {
      alive = false;
    };
  }, [near, still, name, load]);

  // The parent control drives the animation.
  useEffect(() => {
    const el = host.current;
    if (!el || !Comp || still) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fire = (type: "pointerenter" | "pointerleave") =>
      el.querySelector(".lordicon")?.dispatchEvent(new PointerEvent(type));
    const enter = () => fire("pointerenter");
    const leave = () => {
      if (!playing) fire("pointerleave");
    };
    const onFocus = (e: FocusEvent) => {
      if ((e.target as Element).matches?.(":focus-visible")) enter();
    };
    const trigger = el.closest<HTMLElement>("a,button,label,[role=button]") ?? el;
    trigger.addEventListener("pointerenter", enter);
    trigger.addEventListener("pointerleave", leave);
    trigger.addEventListener("focusin", onFocus);
    trigger.addEventListener("focusout", leave);
    return () => {
      trigger.removeEventListener("pointerenter", enter);
      trigger.removeEventListener("pointerleave", leave);
      trigger.removeEventListener("focusin", onFocus);
      trigger.removeEventListener("focusout", leave);
    };
  }, [Comp, still, playing]);

  useEffect(() => {
    if (!Comp || (!play && !playing)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = host.current;
    const id = requestAnimationFrame(() => {
      const icon = el?.querySelector(".lordicon");
      icon?.dispatchEvent(new PointerEvent("pointerenter"));
      if (!playing) icon?.dispatchEvent(new PointerEvent("pointerleave"));
    });
    return () => {
      cancelAnimationFrame(id);
      if (playing) el?.querySelector(".lordicon")?.dispatchEvent(new PointerEvent("pointerleave"));
    };
  }, [Comp, play, playing]);

  const box = size == null ? undefined : typeof size === "number" ? `${size}px` : size;

  return (
    <span
      ref={host}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : (ariaHidden ?? true)}
      className={cn("lord-icon", size == null && !className?.includes("size-") && "size-[1em]", className)}
      style={{ ...(box ? { width: box, height: box } : null), ...style }}
    >
      {still ? (
        <span className="block size-full" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : Comp ? (
        <Comp state={state} />
      ) : null}
    </span>
  );
}

function icon(name: string, load: Loader, defaults?: Partial<IconProps>): IconComponent {
  const Named = (props: IconProps) => <LordIcon name={`${name}:${defaults?.state ?? ""}`} load={load} {...defaults} {...props} />;
  Named.displayName = name;
  return Named;
}

/* Interface */
export const ArrowDown = icon("ArrowDown", () => import("gaylord-icons/lordicon/ArrowDown"));
export const ArrowDownRight = icon("ArrowDownRight", () => import("gaylord-icons/lordicon/ArrowDownRight"));
export const ArrowLeft = icon("ArrowLeft", () => import("gaylord-icons/lordicon/ArrowLeft"));
export const ArrowRight = icon("ArrowRight", () => import("gaylord-icons/lordicon/ArrowRight"));
export const ArrowUpRight = icon("ArrowUpRight", () => import("gaylord-icons/lordicon/ArrowUpRight"));
export const ArrowRotateLeft = icon("ArrowRotateLeft", () => import("gaylord-icons/lordicon/ArrowRotateLeft"));
export const Check = icon("Check", () => import("gaylord-icons/lordicon/Check"));
export const ChevronDown = icon("ChevronDown", () => import("gaylord-icons/lordicon/ChevronDown"));
export const ChevronLeft = icon("ChevronLeft", () => import("gaylord-icons/lordicon/ChevronLeft"));
export const ChevronUp = icon("ChevronUp", () => import("gaylord-icons/lordicon/ChevronUp"));
export const Cross = icon("Cross", () => import("gaylord-icons/lordicon/Cross"));
export const Magnifier = icon("Magnifier", () => import("gaylord-icons/lordicon/Magnifier"));
export const Sliders = icon("SlidersHorizontal", () => import("gaylord-icons/lordicon/SlidersHorizontal"));
export const ThreeDots = icon("ThreeDotsVertical", () => import("gaylord-icons/lordicon/ThreeDotsVertical"));
export const Spinner = icon("SpinnerRing", () => import("gaylord-icons/lordicon/SpinnerRing"), { state: "loop-spin", playing: true });

/* Sections and things */
export const Home = icon("Home", () => import("gaylord-icons/lordicon/Home"));
export const Avatar = icon("Avatar", () => import("gaylord-icons/lordicon/Avatar"));
export const AvatarsGroup = icon("AvatarsGroup", () => import("gaylord-icons/lordicon/AvatarsGroup"));
export const Layers = icon("Layers", () => import("gaylord-icons/lordicon/Layers"));
export const Sparkles = icon("Sparkles", () => import("gaylord-icons/lordicon/Sparkles"));
export const Briefcase = icon("Briefcase", () => import("gaylord-icons/lordicon/Briefcase"));
export const Mail = icon("Mail", () => import("gaylord-icons/lordicon/Mail"));
export const Phone = icon("Phone", () => import("gaylord-icons/lordicon/Phone"));
export const JourneyMap = icon("Map", () => import("gaylord-icons/lordicon/Map"));
export const Compass = icon("Compass", () => import("gaylord-icons/lordicon/Compass"));
export const Globe = icon("Globe", () => import("gaylord-icons/lordicon/Globe"));
export const Code = icon("Code", () => import("gaylord-icons/lordicon/Code"));
export const Smartphone = icon("Smartphone", () => import("gaylord-icons/lordicon/Smartphone"));
export const GridBento = icon("GridBento", () => import("gaylord-icons/lordicon/GridBento"));
export const GridWidget = icon("GridWidget", () => import("gaylord-icons/lordicon/GridWidget"));
export const Rocket = icon("Rocket", () => import("gaylord-icons/lordicon/Rocket"));
export const Bolt = icon("Bolt", () => import("gaylord-icons/lordicon/Bolt"));
export const Bell = icon("Bell", () => import("gaylord-icons/lordicon/Bell"));
export const Calendar = icon("Calendar", () => import("gaylord-icons/lordicon/Calendar"));
export const FileText = icon("FileText", () => import("gaylord-icons/lordicon/FileText"));
export const Share = icon("Share", () => import("gaylord-icons/lordicon/Share"));
export const Signal = icon("Signal", () => import("gaylord-icons/lordicon/Signal"));
export const VolumeLevel2 = icon("VolumeLevel2", () => import("gaylord-icons/lordicon/VolumeLevel2"));
export const VolumeMute = icon("VolumeMute", () => import("gaylord-icons/lordicon/VolumeMute"));
export const Wifi = icon("Wifi", () => import("gaylord-icons/lordicon/Wifi"));
export const ProjectDiagram = icon("ProjectDiagram", () => import("gaylord-icons/lordicon/ProjectDiagram"));
export const Cog = icon("Cog", () => import("gaylord-icons/lordicon/Cog"));
export const Chip = icon("Chip", () => import("gaylord-icons/lordicon/Chip"));
export const BarChart = icon("BarChartVertical", () => import("gaylord-icons/lordicon/BarChartVertical"));
export const LineGraph = icon("LineGraphArrowUp", () => import("gaylord-icons/lordicon/LineGraphArrowUp"));
export const LinkIcon = icon("Link", () => import("gaylord-icons/lordicon/Link"));
export const Cloud = icon("Cloud", () => import("gaylord-icons/lordicon/Cloud"));
export const Data = icon("Data", () => import("gaylord-icons/lordicon/Data"));
export const Lock = icon("Lock", () => import("gaylord-icons/lordicon/Lock"));
export const Api = icon("Api", () => import("gaylord-icons/lordicon/Api"));
export const PenNib = icon("PenNib", () => import("gaylord-icons/lordicon/PenNib"));
export const Translation = icon("Translation", () => import("gaylord-icons/lordicon/Translation"));
export const Brush = icon("Brush", () => import("gaylord-icons/lordicon/Brush"));
export const Flask = icon("Flask", () => import("gaylord-icons/lordicon/Flask"));

/** The set has no battery; this one exists only in the phone's status bar. */
export function BatteryFull({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 26 14" fill="none" aria-hidden="true" className={className}>
      <rect x="0.75" y="0.75" width="21.5" height="12.5" rx="3.5" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      <rect x="3" y="3" width="17" height="8" rx="1.75" fill="currentColor" />
      <path d="M24 5v4c.9-.3 1.5-1.1 1.5-2S24.900 5.300 24 5Z" fill="currentColor" opacity="0.6" />
    </svg>
  );
}
