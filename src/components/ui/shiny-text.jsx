"use client";

import { motion, useReducedMotion } from 'motion/react'

/**
 * ShinyText — a highlight sweeps across muted text.
 * Adapted: theme-aware (base = muted foreground, shine = foreground), any
 * element via `as`, and the sweep stops under reduced motion.
 */
const ShinyText = ({ text, duration = 2.4, delay = 0.6, className = '', as = 'span' }) => {
  const reduce = useReducedMotion()
  const width = Math.max(24, text.length * 2)
  const Comp = as === 'p' ? motion.p : as === 'div' ? motion.div : motion.span

  return (
    <Comp
      initial={{ backgroundPosition: '100% center' }}
      animate={reduce ? undefined : { backgroundPosition: '0% center' }}
      transition={{ repeat: Infinity, duration, repeatDelay: delay, ease: 'linear' }}
      className={`relative inline-block pb-[0.2em] bg-[length:250%_100%] bg-clip-text bg-no-repeat text-transparent ${className}`}
      style={{
        backgroundImage: `
          linear-gradient(
            90deg,
            transparent calc(50% - ${width}px),
            var(--foreground) 50%,
            transparent calc(50% + ${width}px)
          ),
          linear-gradient(color-mix(in oklch, var(--foreground) 55%, transparent), color-mix(in oklch, var(--foreground) 55%, transparent))
        `,
      }}
    >
      {text}
    </Comp>
  )
}

export default ShinyText
