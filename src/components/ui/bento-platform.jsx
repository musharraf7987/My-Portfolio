"use client";

import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { ChevronDown, Globe, ThreeDots as MoreHorizontal, Rocket, ArrowRotateLeft as RotateCcw, Magnifier as Search, Sliders as SlidersHorizontal, Code as SquareTerminal, Avatar as User, Bolt as Zap } from '@/components/site/icons'
import { cn } from '@/lib/utils'

const checks = [
  { label: 'Types check', done: true },
  { label: 'Unit tests passed', done: true },
  { label: 'Code reviewed', done: true },
  { label: 'Preview approved', done: true },
  { label: 'Security scan' },
]

const actions = [
  { label: 'Deploy to production', shortcut: 'D', icon: Rocket },
  { label: 'Deploy a preview', shortcut: 'P', icon: Zap },
  { label: 'Roll back last deploy', shortcut: 'R', icon: RotateCcw },
]

const tabs = [
  { label: 'All', count: 4 },
  { label: 'Team', count: 3 },
  { label: 'System', count: 1 },
]

const inbox = [
  { title: 'Maya deployed to production', author: 'Maya Chen', time: '2m' },
  { title: 'Leo approved #482', author: 'Leo Park', time: '9m' },
  { title: 'Dependency update available', time: '14m' },
  { title: 'Ana commented on #479', author: 'Ana Ruiz', time: '1h' },
]

const offsets = [12, -12, 28, 0, 20, -4]
const START = -120
const SWEEP = 240
const TICKS = 48

function round(n) {
  // Keep SSR + client path strings identical across float environments.
  return Math.round(n * 1e4) / 1e4
}

function polar(radius, deg) {
  const rad = ((deg - 90) * Math.PI) / 180
  return [round(radius * Math.cos(rad)), round(radius * Math.sin(rad))]
}

function arc(radius) {
  const [x1, y1] = polar(radius, START)
  const [x2, y2] = polar(radius, START + SWEEP)
  return `M ${x1} ${y1} A ${radius} ${radius} 0 1 1 ${x2} ${y2}`
}

function useSeen(ref, amount = 0.5) {
  return useInView(ref, { once: true, amount })
}

function NumberTicker({ value }) {
  const decimals = String(value).split('.')[1]?.length ?? 0
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(reduce ? value : 0)

  useEffect(() => {
    if (reduce) {
      setShown(value)
      return
    }
    const start = performance.now()
    let frame
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1600)
      setShown(value * (1 - Math.pow(1 - t, 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduce, value])

  return shown.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

function Gauge({ value = 46.9, max = 100, unit = '%', label }) {
  const ref = useRef(null)
  const seen = useSeen(ref)
  const reduce = useReducedMotion()
  const id = useId()
  const progress = Math.min(Math.max(value / max, 0), 1)
  const spring = { type: 'spring', bounce: 0.2, duration: reduce ? 0 : 1.8, delay: 0.2 }

  return (
    <div ref={ref} className="relative h-64 w-full [--gauge:var(--bento-light,var(--foreground))]">
      <div className="absolute -right-10 -bottom-24 size-80">
        <svg aria-hidden viewBox="-160 -160 320 320" fill="none" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="-118">
              <stop offset="0" style={{ stopColor: 'var(--gauge)', stopOpacity: 0.1 }} />
              <stop offset="1" style={{ stopColor: 'var(--gauge)' }} />
            </linearGradient>
          </defs>
          <circle r="152" className="fill-foreground/[0.015] stroke-foreground/5" strokeWidth="10" />
          <circle r="104" className="stroke-foreground/5" strokeDasharray="1 5" />
          {Array.from({ length: TICKS + 1 }, (_, index) => {
            const angle = START + (SWEEP * index) / TICKS
            const major = index % 6 === 0
            const [x1, y1] = polar(140, angle)
            const [x2, y2] = polar(major ? 128 : 133, angle)
            const on = index / TICKS <= progress
            return (
              <path
                key={index}
                d={`M ${x1} ${y1} L ${x2} ${y2}`}
                strokeLinecap="round"
                strokeWidth={major ? 1.75 : 1.25}
                className={on ? 'stroke-(--gauge)' : 'stroke-foreground/15'}
                opacity={!seen && on ? 0.2 : 1}
              />
            )
          })}
          <path d={arc(118)} className="stroke-foreground/6" strokeWidth="6" strokeLinecap="round" />
          <motion.path d={arc(118)} stroke={`url(#${id})`} strokeWidth="12" strokeLinecap="round" className="opacity-50 blur-md" initial={{ pathLength: 0 }} animate={{ pathLength: seen ? progress : 0 }} transition={spring} />
          <motion.path d={arc(118)} stroke={`url(#${id})`} strokeWidth="6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: seen ? progress : 0 }} transition={spring} />
        </svg>
        <div className="absolute inset-0 transition-[rotate] duration-700 ease-out group-hover/bento-card:rotate-6">
          <motion.div
            className="absolute bottom-1/2 left-1/2 -ml-0.5 h-[39%] w-1 origin-bottom rounded-full bg-linear-to-t from-transparent via-foreground/60 to-foreground shadow-[0_0_12px_var(--gauge)]"
            initial={{ rotate: START }}
            animate={{ rotate: seen ? START + SWEEP * progress : START }}
            transition={spring}
          />
        </div>
        <div className="absolute top-1/2 left-1/2 -m-6 flex size-12 items-center justify-center rounded-full bg-popover shadow-lg ring-1 ring-foreground/10 dark:shadow-2xl">
          <span className="size-3.5 rounded-full bg-foreground/70 ring-4 ring-foreground/5" />
        </div>
      </div>
      <div className="absolute top-6 left-6 rounded-2xl bg-popover/80 px-4 py-3 shadow-lg ring-1 ring-foreground/10 backdrop-blur-md transition-shadow duration-300 group-hover/bento-card:ring-foreground/20">
        <div className="text-3xl font-medium tracking-tight">
          <NumberTicker value={value} />
          {unit}
        </div>
        <div className="max-w-28 text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  )
}

function Checklist({ items }) {
  const ref = useRef(null)
  const seen = useSeen(ref)
  const reduce = useReducedMotion()
  const lastDone = items.findLastIndex((item) => item.done)
  const [cursor, setCursor] = useState(-1)

  useEffect(() => {
    if (!seen || cursor >= lastDone) return
    if (reduce) {
      setCursor(lastDone)
      return
    }
    const timeout = setTimeout(() => setCursor((current) => current + 1), cursor === -1 ? 500 : 550)
    return () => clearTimeout(timeout)
  }, [cursor, lastDone, reduce, seen])

  return (
    <div ref={ref} className="flex w-full flex-col gap-2.5 px-8 py-6">
      {items.map((item, index) => {
        const checked = item.done && index <= cursor
        const current = checked && index === cursor
        return (
          <motion.div
            key={item.label}
            data-checked={checked || undefined}
            data-current={current || undefined}
            initial={{ opacity: 0, x: 24 }}
            animate={seen ? { opacity: current ? 1 : checked ? 0.8 : 0.55, x: 0, y: current ? -2 : 0, scale: current ? 1.04 : 0.98 } : undefined}
            transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0.25, duration: 0.5, delay: cursor === -1 ? index * 0.06 : 0 }}
            style={{ marginLeft: offsets[index % offsets.length] }}
            className="group/row relative -mr-24 flex h-10 origin-left items-center gap-2.5 rounded-xl bg-foreground/[0.025] pr-3 pl-3 text-sm text-muted-foreground ring-1 ring-foreground/6 data-checked:text-foreground/80 data-current:z-10 data-current:bg-popover data-current:text-foreground data-current:shadow-xl data-current:ring-foreground/12"
          >
            <span className="flex size-4 shrink-0 items-center justify-center rounded-[5px] ring-1 ring-foreground/20 group-data-checked/row:bg-(--bento-light) group-data-checked/row:text-background group-data-checked/row:ring-transparent">
              <svg viewBox="0 0 16 16" fill="none" className="size-3" aria-hidden>
                <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.25, delay: 0.08 }} />
              </svg>
            </span>
            <span className="truncate">{item.label}</span>
          </motion.div>
        )
      })}
    </div>
  )
}

function Command({ query, heading, items }) {
  const ref = useRef(null)
  const seen = useSeen(ref)
  const reduce = useReducedMotion()
  const [count, setCount] = useState(0)
  const done = count === query.length

  useEffect(() => {
    if (!seen || count >= query.length) return
    if (reduce) {
      setCount(query.length)
      return
    }
    const timeout = setTimeout(() => setCount((current) => current + 1), count === 0 ? 300 : 55)
    return () => clearTimeout(timeout)
  }, [count, query.length, reduce, seen])

  return (
    <div ref={ref} className="w-full px-6 pt-10 pb-6">
      <div className="relative mx-auto max-w-80 rounded-2xl bg-popover/90 p-1 shadow-lg ring-1 ring-foreground/10 backdrop-blur-md">
        <div className="flex h-10 items-center gap-2.5 px-3 text-sm">
          <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate">
            {query.slice(0, count)}
            {!done && <span className="ml-px inline-block h-4 w-px translate-y-0.5 bg-foreground" />}
          </span>
          <kbd className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-border bg-muted px-1 text-xs text-muted-foreground">Esc</kbd>
        </div>
        <div className="-mx-1 my-1 h-px bg-border/60" />
        {heading && (
          <motion.div initial={false} animate={{ opacity: done ? 1 : 0 }} className="px-3 pt-2 pb-1.5 text-xs text-muted-foreground">
            {heading}
          </motion.div>
        )}
        <div className="relative">
          <span aria-hidden data-done={done || undefined} className="absolute inset-x-0 top-0 h-9 rounded-xl bg-accent opacity-0 transition-[translate,opacity] duration-300 ease-out group-hover/bento-card:translate-y-9 data-done:opacity-100" />
          {items.map((item, index) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.label}
                data-index={index}
                initial={false}
                animate={{ opacity: done ? 1 : 0, y: done ? 0 : 4 }}
                transition={{ duration: reduce ? 0 : 0.3, delay: index * 0.04 }}
                className="relative flex h-9 items-center gap-2.5 px-3 text-sm text-muted-foreground data-[index=0]:text-foreground group-hover/bento-card:data-[index=0]:text-muted-foreground group-hover/bento-card:data-[index=1]:text-foreground"
              >
                <Icon className="size-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                <kbd className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-border bg-muted px-1 text-xs">{item.shortcut}</kbd>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Inbox({ title, tabs: tabItems, items }) {
  const ref = useRef(null)
  const seen = useSeen(ref, 0.4)
  const reduce = useReducedMotion()
  const [cursor, setCursor] = useState(0)

  useEffect(() => {
    if (!seen || reduce || items.length < 2) return
    const interval = setInterval(() => setCursor((current) => current + 1), 3200)
    return () => clearInterval(interval)
  }, [items.length, reduce, seen])

  const rows = Array.from({ length: Math.min(4, items.length) }, (_, index) => {
    const at = ((index - cursor) % items.length + items.length) % items.length
    return { ...items[at], key: cursor - index }
  })

  return (
    <div ref={ref} className="absolute inset-0 pt-8 pl-8">
      <div className="relative w-[calc(100%+2rem)] rounded-2xl bg-popover/80 shadow-lg ring-1 ring-foreground/10 backdrop-blur-md transition-transform duration-500 group-hover/bento-card:-translate-y-1">
        <div className="flex h-11 items-center gap-1.5 px-4 text-sm font-medium">
          {title}
          <ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
          <SlidersHorizontal aria-hidden className="ml-auto size-4 text-muted-foreground" />
          <MoreHorizontal aria-hidden className="ml-3 size-4 text-muted-foreground" />
        </div>
        <div className="flex gap-5 border-b border-border/60 px-4 text-sm">
          {tabItems.map((tab, index) => (
            <span key={tab.label} className={cn('relative flex items-center gap-1.5 pb-2.5 text-muted-foreground', index === 0 && 'text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-foreground')}>
              {tab.label}
              <span className="min-w-4 rounded-full bg-foreground/8 px-1.5 text-xs tabular-nums">{tab.count}</span>
            </span>
          ))}
        </div>
        <div className="flex flex-col p-1.5">
          <AnimatePresence mode="popLayout">
            {rows.map((row, index) => (
              <motion.div
                key={row.key}
                layout={!reduce}
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={seen ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -12, scale: 0.98 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ type: 'spring', bounce: 0.15, duration: reduce ? 0 : 0.5, delay: cursor === 0 ? 0.15 + index * 0.08 : 0 }}
                className="group/row flex items-center gap-3 rounded-xl px-2.5 py-2 first:group-hover/bento-card:bg-accent"
              >
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-foreground/15 group-first/row:bg-(--bento-light)" />
                <span className="flex size-7 items-center justify-center rounded-full bg-foreground/6 text-[10px] font-medium">
                  {row.author ? row.author.split(' ').map((part) => part[0]).join('').slice(0, 2) : <User aria-hidden className="size-3.5" />}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm">{row.title}</span>
                <span className="pr-8 text-xs text-muted-foreground tabular-nums">{row.time}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

function Pipeline({ url, command }) {
  const ref = useRef(null)
  const seen = useSeen(ref)
  const reduce = useReducedMotion()
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!seen || count >= command.length) return
    if (reduce) {
      setCount(command.length)
      return
    }
    const timeout = setTimeout(() => setCount((current) => current + 1), count === 0 ? 1300 : 45)
    return () => clearTimeout(timeout)
  }, [command.length, count, reduce, seen])

  const enter = (delay) => ({
    initial: { opacity: 0, y: 8 },
    animate: seen ? { opacity: 1, y: 0 } : undefined,
    transition: reduce ? { duration: 0 } : { delay, duration: 0.4 },
  })

  return (
    <div ref={ref} className="flex w-full flex-col items-center px-6 pt-8 pb-12 [--pipe:var(--bento-light,var(--foreground))]">
      <motion.div {...enter(0)} className="w-full max-w-80 rounded-2xl bg-popover/80 p-2 shadow-lg ring-1 ring-foreground/10 backdrop-blur-md">
        <div aria-hidden className="flex gap-1.5 px-1.5 pt-0.5 pb-2">
          <span className="size-2 rounded-full bg-foreground/15" />
          <span className="size-2 rounded-full bg-foreground/15" />
          <span className="size-2 rounded-full bg-foreground/15" />
        </div>
        <div className="flex h-9 items-center gap-2 rounded-xl bg-foreground/4 px-3 text-sm ring-1 ring-foreground/6">
          <Globe aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{url}</span>
        </div>
      </motion.div>
      <div aria-hidden className="relative z-10 flex flex-col items-center">
        <span className="-mt-[5px] size-2.5 rounded-full bg-card ring-1 ring-foreground/30" />
        <motion.span initial={{ scaleY: 0 }} animate={seen ? { scaleY: 1 } : undefined} transition={{ delay: 0.35, duration: 0.25 }} className="h-5 w-px origin-top bg-foreground/25" />
        <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={seen ? { scale: 1, opacity: 1 } : undefined} transition={{ delay: 0.6, type: 'spring', bounce: 0.45, duration: 0.5 }} className="flex size-9 items-center justify-center rounded-full bg-popover ring-1 ring-(--pipe)/40">
          <Zap className="size-4" />
        </motion.span>
        <motion.span initial={{ scaleY: 0 }} animate={seen ? { scaleY: 1 } : undefined} transition={{ delay: 0.85, duration: 0.25 }} className="h-5 w-px origin-top bg-foreground/25" />
        <span className="-mb-[5px] size-2.5 rounded-full bg-card ring-1 ring-foreground/30" />
      </div>
      <motion.div {...enter(1)} className="flex h-12 w-full max-w-64 items-center gap-3 rounded-2xl bg-popover/80 px-2 shadow-lg ring-1 ring-foreground/10 backdrop-blur-md">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/8">
          <SquareTerminal aria-hidden className="size-4" />
        </span>
        <span className="truncate font-mono text-sm">
          {command.slice(0, count)}
          <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 bg-foreground/60" />
        </span>
      </motion.div>
    </div>
  )
}

function Light({ className }) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-x-0 top-0 -z-10 h-full origin-top opacity-80 transition-[opacity,scale] duration-700 group-hover/bento-card:scale-110 group-hover/bento-card:opacity-100',
        'bg-[radial-gradient(50%_70%_at_50%_0%,var(--bento-tint),transparent_70%),radial-gradient(50%_90%_at_50%_0%,var(--glow),transparent_70%)]',
        className,
      )}
    />
  )
}

function Card({ className, visual, title, description }) {
  return (
    <div className={cn('group/bento-card relative isolate flex min-h-80 flex-col overflow-hidden rounded-3xl bg-card text-card-foreground shadow-[inset_0_1px_0_var(--highlight)] ring-1 ring-foreground/8 md:col-span-2', className)}>
      <Light />
      <div className="relative flex min-h-48 flex-1 items-center justify-center overflow-hidden [mask-image:linear-gradient(to_bottom,black_calc(100%-4rem),transparent)]">
        {visual}
      </div>
      <div className="flex flex-col gap-1.5 p-6 pt-0">
        <h3 className="text-base font-medium tracking-tight">{title}</h3>
        <p className="max-w-sm text-sm text-pretty text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

export default function BentoPlatform() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 [--bento-light:#8b7cf7] [--bento-tint:color-mix(in_oklab,var(--bento-light)_35%,transparent)] [--brand:#8b7cf7] [--glow:color-mix(in_oklab,var(--bento-light)_45%,transparent)] [--highlight:rgba(255,255,255,0.65)] sm:px-6 md:py-24">
      <div className="mx-auto mb-12 flex max-w-2xl flex-col items-center gap-4 text-center">
        <span className="text-sm text-muted-foreground">Developer platform</span>
        <h2 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Ship faster, without the busywork</h2>
        <p className="max-w-xl text-pretty text-muted-foreground">Builds, checks, deploys and the conversation around them, in one place that keeps up with your team.</p>
      </div>
      <div className="grid w-full auto-rows-[minmax(24rem,auto)] grid-cols-1 gap-4 md:grid-cols-6">
        <Card className="md:col-span-3" title="Builds in seconds" description="Incremental builds and a shared cache cut the wait between a save and a preview." visual={<Gauge value={46.9} label="faster time to build" />} />
        <Card className="md:col-span-3" title="Merge with confidence" description="Types, tests and review run on every pull request, and nothing ships until they pass." visual={<Checklist items={checks} />} />
        <Card title="Everything is a keystroke" description="Deploy, preview or roll back from one palette." visual={<Command query="deploy" heading="Actions" items={actions} />} />
        <Card title="Stay in sync" description="Deploys, reviews and alerts land in one inbox as they happen." visual={<Inbox title="Inbox" tabs={tabs} items={inbox} />} />
        <Card title="Push and walk away" description="Every push gets a preview, a check and a deploy, in order." visual={<Pipeline url="preview.yourapp.dev/pr-482" command="deploy --prod" />} />
      </div>
    </section>
  )
}

export { Gauge, Checklist, Command, Inbox, Pipeline as DeployFlow, Card as BentoCard }
