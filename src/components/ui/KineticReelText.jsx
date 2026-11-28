"use client";

/**
 * KineticReelText — a 3D mechanical cylinder reel ("I build [marketplaces]").
 *
 * Adapted for the portfolio:
 * - Colours come from theme tokens (foreground / brand / muted) instead of a
 *   `theme` prop, so it is right in both themes without wiring.
 * - Mouse-wheel scrubbing is opt-in (`wheel`): by default it never hijacks
 *   page scroll (Lenis) when the pointer is over the headline.
 * - Screen readers get one static sentence; the reel itself is aria-hidden.
 * - Autoplay stops under prefers-reduced-motion.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSpring, useMotionValue, useReducedMotion } from 'motion/react';

export const DEFAULT_REEL_ITEMS = ['buttons', 'sidebars', 'shaders', 'loaders', 'orbs'];

export function KineticReelText({
  prefix = 'we make',
  items = DEFAULT_REEL_ITEMS,
  interval = 2000,
  className = '',
  textClassName = 'text-2xl sm:text-4xl md:text-5xl lg:text-6xl',
  prefixClassName = 'font-bold tracking-[-0.03em]',
  rowHeight = 48,
  viewportHeight = 160,
  reelWidthClassName = 'w-[150px] sm:w-[230px] md:w-[300px] lg:w-[360px]',
  autoPlay = true,
  wheel = false,
  onSelect = null,
}) {
  const reduce = useReducedMotion();
  const numItems = items.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const snapTimeoutRef = useRef(null);

  const drumIndex = useMotionValue(0);
  const smoothDrum = useSpring(drumIndex, { stiffness: 240, damping: 26, mass: 0.75 });
  const [displayPos, setDisplayPos] = useState(0);

  useEffect(() => {
    return smoothDrum.on('change', (latest) => {
      setDisplayPos(latest);
      const normalized = ((Math.round(latest) % numItems) + numItems) % numItems;
      if (normalized !== activeIndex) {
        setActiveIndex(normalized);
        onSelect?.(items[normalized]);
      }
    });
  }, [smoothDrum, activeIndex, numItems, items, onSelect]);

  const advance = useCallback(
    (direction = 1) => {
      drumIndex.set(Math.round(drumIndex.get()) + direction);
    },
    [drumIndex],
  );

  useEffect(() => {
    if (!autoPlay || reduce) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      advance(1);
    }, interval);
    return () => clearInterval(id);
  }, [autoPlay, reduce, interval, advance]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !wheel) return;
    const handleWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      drumIndex.set(drumIndex.get() + e.deltaY * 0.0035);
      if (snapTimeoutRef.current) clearTimeout(snapTimeoutRef.current);
      snapTimeoutRef.current = setTimeout(() => drumIndex.set(Math.round(drumIndex.get())), 160);
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
      if (snapTimeoutRef.current) clearTimeout(snapTimeoutRef.current);
    };
  }, [drumIndex, wheel]);

  const baseCenter = Math.floor(displayPos);
  const visibleSlots = [-2, -1, 0, 1, 2];

  return (
    <div
      ref={containerRef}
      onClick={() => advance(1)}
      data-sound="tick"
      className={`relative flex max-w-full cursor-pointer select-none items-center ${className}`}
      style={{ perspective: '900px' }}
      {...(wheel ? { 'data-lenis-prevent': true } : {})}
    >
      <span className="sr-only">
        {prefix} {items.join(', ')}.
      </span>
      <div aria-hidden="true" className="flex max-w-full flex-row items-center gap-2 overflow-visible sm:gap-4">
        <span className={`${textClassName} ${prefixClassName} shrink-0 text-right text-foreground antialiased`}>
          {prefix}
        </span>

        <div
          className={`relative flex shrink-0 items-center justify-start overflow-hidden ${reelWidthClassName}`}
          style={{
            height: `${viewportHeight}px`,
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
          }}
        >
          <div className="relative h-full w-full" style={{ transformStyle: 'preserve-3d' }}>
            {visibleSlots.map((slotOffset) => {
              const itemGlobalIndex = baseCenter + slotOffset;
              const offset = itemGlobalIndex - displayPos;
              const absOffset = Math.abs(offset);
              const itemIndex = ((itemGlobalIndex % numItems) + numItems) % numItems;
              const y = offset * rowHeight;
              const rotateX = offset * -32;
              const scale = Math.max(0.82, 1 - absOffset * 0.1);
              const opacity =
                absOffset < 0.45 ? 1 - absOffset * 0.4 : Math.max(0.08, 0.42 - (absOffset - 0.45) * 0.32);
              const isCenter = absOffset < 0.45;

              return (
                <div
                  key={`${itemGlobalIndex}`}
                  className="pointer-events-none absolute left-0 right-0 flex transform-gpu items-center justify-start text-left"
                  style={{
                    top: `calc(50% - ${rowHeight / 2}px)`,
                    height: `${rowHeight}px`,
                    transform: `translateY(${y}px) translateZ(${-absOffset * 18}px) rotateX(${rotateX}deg) scale(${scale})`,
                    transformOrigin: 'left center',
                    opacity,
                  }}
                >
                  <span
                    className={`${textClassName} whitespace-nowrap leading-none tracking-[-0.025em] antialiased ${
                      isCenter ? 'font-semibold text-brand' : 'font-medium text-muted-foreground'
                    }`}
                  >
                    {items[itemIndex]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default KineticReelText;
