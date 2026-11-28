"use client";

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll } from 'motion/react'
import { Check, ChevronUp, Cross as X } from '@/components/site/icons'
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL } from '@/lib/ease'
import { cn } from '@/lib/utils'
import { useLenis } from 'lenis/react'

const EASE_IN = [0.4, 0, 1, 1]
const RING = 2 * Math.PI * 13
const SCROLL_OFFSET = ['start 75%', 'end 60%']
const FILTERS = ['shipped', 'progress', 'planned']

const STATUS_LABELS = {
  shipped: 'Shipped',
  progress: 'In progress',
  planned: 'Planned',
}

const LABELS = {
  eyebrow: 'Roadmap',
  title: 'What we are building, and what comes next.',
  description:
    'Updated every two weeks. Vote for the work that matters to your team and open any item to see what is included.',
  filterAll: 'All',
  filterAriaLabel: 'Filter roadmap',
  closeDetails: 'Close details',
  progress: 'Progress',
  included: 'What is included',
  voted: 'Thanks — your vote is in.',
  notVoted: 'Want this sooner?',
  vote: 'Vote for',
  removeVote: 'Remove vote for',
  votes: 'votes',
}

const PERIODS = [
  {
    id: 'q3',
    label: 'Shipped',
    period: 'Jul – Sep 2026',
    items: [
      {
        id: 'shared-spaces',
        title: 'Shared spaces',
        summary: 'Group projects by team and invite partners into a single space.',
        area: 'Collaboration',
        status: 'shipped',
        votes: 412,
        included: ['Space-level members and roles', 'Partner access without a paid seat', 'Pinned projects for each space'],
      },
      {
        id: 'offline',
        title: 'Offline editing',
        summary: 'Keep writing on a flight and sync changes when you reconnect.',
        area: 'Apps',
        status: 'shipped',
        votes: 286,
        included: ['Local drafts on desktop and mobile', 'Conflict review when edits overlap', 'Sync status in the sidebar'],
      },
    ],
  },
  {
    id: 'q4',
    label: 'Now',
    period: 'Oct – Dec 2026',
    items: [
      {
        id: 'calendar',
        title: 'Two-way calendar sync',
        summary: 'See due dates next to meetings and move them from either side.',
        area: 'Integrations',
        status: 'progress',
        progress: 68,
        votes: 538,
        included: ['Google and Outlook calendars', 'Drag to reschedule from the calendar', 'Per-project sync settings'],
      },
      {
        id: 'permissions',
        title: 'Field-level permissions',
        summary: 'Choose who can view or edit sensitive fields on any record.',
        area: 'Security',
        status: 'progress',
        progress: 34,
        votes: 197,
        included: ['Hidden and read-only fields', 'Permission presets for common roles', 'Audit entries for every change'],
      },
    ],
  },
  {
    id: 'q1',
    label: 'Next',
    period: 'Jan – Mar 2027',
    items: [
      {
        id: 'api',
        title: 'Public API v2',
        summary: 'Faster endpoints, webhooks for every event, and typed SDKs.',
        area: 'Developers',
        status: 'planned',
        votes: 344,
        included: ['Webhooks with retries', 'TypeScript and Python SDKs', 'Usage dashboard for API keys'],
      },
      {
        id: 'widgets',
        title: 'Home screen widgets',
        summary: 'Check today’s work and add quick notes without opening the app.',
        area: 'Apps',
        status: 'planned',
        votes: 159,
        included: ['Today and inbox widgets', 'Quick capture from the lock screen', 'Light and dark styles'],
      },
    ],
  },
  {
    id: 'later',
    label: 'Later',
    period: 'Exploring',
    items: [
      {
        id: 'custom-fields',
        title: 'Formula fields',
        summary: 'Calculate totals, dates, and scores from the fields you already track.',
        area: 'Data',
        status: 'planned',
        votes: 121,
        included: ['Arithmetic and date functions', 'References across linked records', 'Live previews while editing'],
      },
    ],
  },
]

function DigitSwap({ value, direction = 'up' }) {
  const reduce = useReducedMotion()
  const text = String(value)
  return (
    <span className="inline-flex items-baseline overflow-hidden whitespace-nowrap font-mono tabular-nums">
      <AnimatePresence initial={false} mode="popLayout">
        {Array.from(text, (character, index) => (
          <motion.span
            key={`${index}-${character}`}
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: direction === 'up' ? '45%' : '-45%' }}
            animate={{ opacity: 1, y: '0%' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: direction === 'up' ? '-45%' : '45%' }}
            transition={{ duration: reduce ? 0 : 0.18, delay: index * 0.006 }}
            className="inline-block"
          >
            {character}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  )
}

function VoteButton({ item, voted, onVote, labels }) {
  const count = item.votes + (voted ? 1 : 0)
  return (
    <button
      type="button"
      aria-pressed={voted}
      aria-label={`${voted ? labels.removeVote : labels.vote} ${item.title}, ${count} ${labels.votes}`}
      onClick={onVote}
      className={cn(
        'relative z-10 inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium select-none',
        voted
          ? 'bg-primary text-primary-foreground hover:bg-primary/90'
          : 'border border-border bg-transparent text-foreground hover:bg-primary/5',
      )}
    >
      <ChevronUp className="size-3.5" aria-hidden="true" />
      <DigitSwap value={count} direction={voted ? 'up' : 'down'} />
    </button>
  )
}

function StatusMark({ status, progress = 0, reduce, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-8 place-items-center rounded-full bg-background',
        status === 'planned' && 'border border-dashed border-border',
        className,
      )}
    >
      {status === 'shipped' ? (
        <span className="grid size-8 place-items-center rounded-full bg-muted">
          <Check className="size-3.5" />
        </span>
      ) : null}
      {status === 'progress' ? (
        <svg viewBox="0 0 32 32" className="size-8 -rotate-90" aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="none" strokeWidth="2" className="stroke-border" />
          <motion.circle
            cx="16"
            cy="16"
            r="13"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={RING}
            className="stroke-foreground"
            initial={{ strokeDashoffset: reduce ? RING * (1 - progress / 100) : RING }}
            whileInView={{ strokeDashoffset: RING * (1 - progress / 100) }}
            viewport={{ once: true }}
            transition={reduce ? { duration: 0 } : { duration: 1.1, ease: EASE_OUT }}
          />
        </svg>
      ) : null}
      {status === 'planned' ? <span className="size-1.5 rounded-full bg-muted-foreground" /> : null}
    </span>
  )
}

function RoadmapCard({ item, voted, onVote, onOpen, labels, statusLabels, showVotes }) {
  const meta = `${item.area} · ${statusLabels[item.status]}${item.status === 'progress' && item.progress != null ? ` · ${item.progress}%` : ''}`
  return (
    <article className="group/card relative rounded-2xl border border-border bg-background p-5 transition-colors duration-200 hover:border-foreground/25 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-foreground">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{meta}</p>
          <h4 className="mt-2 text-xl font-medium">
            <button
              type="button"
              onClick={onOpen}
              aria-haspopup="dialog"
              className="text-left text-xl font-medium after:absolute after:inset-0 after:content-[''] focus-visible:ring-0 focus-visible:ring-offset-0"
            >
              {item.title}
            </button>
          </h4>
          <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">{item.summary}</p>
        </div>
        {showVotes ? <VoteButton item={item} voted={voted} onVote={onVote} labels={labels} /> : (
          <span aria-hidden="true" className="mt-1 shrink-0 text-xs text-muted-foreground transition-colors group-hover/card:text-foreground">Details ↗</span>
        )}
      </div>
    </article>
  )
}

function Period({ period, isVoted, onVote, onOpen, labels, statusLabels, reduce, showVotes }) {
  const transition = reduce ? { duration: 0 } : SPRING_LAYOUT
  return (
    <motion.section
      layout
      aria-labelledby={`roadmap-${period.id}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={transition}
      className="grid gap-4 pb-12 last:pb-0 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-10"
    >
      <div className="pl-12 lg:sticky lg:top-24 lg:self-start lg:pt-4 lg:pl-0">
        <h3 id={`roadmap-${period.id}`} className="text-xl font-medium">
          {period.label}
        </h3>
        <p className="mt-1 font-mono text-xs text-muted-foreground">{period.period}</p>
      </div>
      <ul className="space-y-3">
        <AnimatePresence initial={false} mode="popLayout">
          {period.items.map((item) => (
            <motion.li
              key={item.id}
              layout
              initial={reduce ? false : { opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, filter: 'blur(4px)' }}
              transition={transition}
              className="relative pl-12"
            >
              <StatusMark status={item.status} progress={item.progress} reduce={reduce} className="absolute top-5 left-0" />
              <RoadmapCard
                item={item}
                voted={isVoted(item.id)}
                onVote={() => onVote(item.id)}
                onOpen={() => onOpen(item)}
                labels={labels}
                statusLabels={statusLabels}
                showVotes={showVotes}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </motion.section>
  )
}

function Details({ item, voted, onVote, onClose, labels, statusLabels, reduce, showVotes }) {
  return (
    <div>
      <header className="flex items-start gap-3 border-b border-border px-6 py-5">
        <StatusMark status={item.status} progress={item.progress} reduce={reduce} className="mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">
            {item.area} · {statusLabels[item.status]}
          </p>
          <h3 className="mt-1 text-xl font-medium">{item.title}</h3>
        </div>
        <button
          type="button"
          aria-label={labels.closeDetails}
          onClick={onClose}
          autoFocus
          className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-primary/5 hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>
      <div className="space-y-6 px-6 py-6">
        <p className="text-sm leading-6 text-muted-foreground">{item.summary}</p>
        {item.status === 'progress' && item.progress != null ? (
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{labels.progress}</span>
              <span className="font-mono tabular-nums">{item.progress}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <motion.div
                initial={{ scaleX: reduce ? item.progress / 100 : 0 }}
                animate={{ scaleX: item.progress / 100 }}
                transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT, delay: 0.15 }}
                className="h-full origin-left rounded-full bg-foreground"
              />
            </div>
          </div>
        ) : null}
        {item.included.length > 0 ? (
          <div>
            <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">{labels.included}</p>
            <ul className="mt-3 space-y-3">
              {item.included.map((line, index) => (
                <motion.li
                  key={line}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduce ? { duration: 0 } : { ...SPRING_PANEL, delay: 0.12 + 0.06 * index }}
                  className="flex items-start gap-3 text-sm leading-6"
                >
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-muted">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                  {line}
                </motion.li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      {showVotes ? (
        <footer className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
          <p className="text-sm text-muted-foreground">{voted ? labels.voted : labels.notVoted}</p>
          <VoteButton item={item} voted={voted} onVote={onVote} labels={labels} />
        </footer>
      ) : item.footer ? (
        <footer className="border-t border-border px-6 py-4">{item.footer}</footer>
      ) : null}
    </div>
  )
}

/** @param {{ periods?: any[], statusLabels?: Record<string, string>, labels?: Record<string, string>, defaultVotedIds?: string[], onVote?: (id: string, voted: boolean) => void, onOpenItem?: (item: any) => void, className?: string, showVotes?: boolean, filters?: string[] }} props */
export default function RoadmapTimeline({
  periods = PERIODS,
  statusLabels = undefined,
  labels = undefined,
  defaultVotedIds = [],
  onVote = undefined,
  onOpenItem = undefined,
  className = undefined,
  showVotes = true,
  filters: filterValues = FILTERS,
}) {
  const copy = { ...LABELS, ...labels }
  const statuses = { ...STATUS_LABELS, ...statusLabels }
  const reduce = useReducedMotion()
  const titleId = useId()
  const trackRef = useRef(null)
  const [filter, setFilter] = useState('all')
  const [voted, setVoted] = useState(() => new Set(defaultVotedIds))
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const { scrollYProgress } = useScroll({ target: trackRef, offset: SCROLL_OFFSET })

  const items = useMemo(() => periods.flatMap((period) => period.items), [periods])
  const visible = useMemo(
    () =>
      periods
        .map((period) => ({
          ...period,
          items: period.items.filter((item) => filter === 'all' || item.status === filter),
        }))
        .filter((period) => period.items.length > 0),
    [periods, filter],
  )

  const toggleVote = (id) => {
    const next = !voted.has(id)
    setVoted((current) => {
      const copy = new Set(current)
      if (next) copy.add(id)
      else copy.delete(id)
      return copy
    })
    onVote?.(id, next)
  }

  const openItem = (item) => {
    setSelected(item)
    setOpen(true)
    onOpenItem?.(item)
  }

  // Pause Lenis (page scroll) while the dialog is open.
  const lenis = useLenis()
  useEffect(() => {
    if (!open || !lenis) return
    lenis.stop()
    return () => lenis.start()
  }, [open, lenis])

  const filters = [
    { value: 'all', label: copy.filterAll },
    ...filterValues.map((value) => ({ value, label: statuses[value] })),
  ]

  return (
    <section
      className={cn('w-full bg-background px-4 py-16 font-sans text-foreground sm:px-8 sm:py-24', className)}
      aria-labelledby={titleId}
    >
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">{copy.eyebrow}</p>
            <h2 id={titleId} className="mt-4 text-4xl font-medium tracking-tight text-balance">
              {copy.title}
            </h2>
            <p className="mt-4 text-pretty leading-7 text-muted-foreground">{copy.description}</p>
          </div>
          <div role="tablist" aria-label={copy.filterAriaLabel} className="inline-flex min-w-max items-center gap-1 overflow-x-auto rounded-full bg-card p-1">
            {filters.map((option) => {
              const count = option.value === 'all' ? items.length : items.filter((item) => item.status === option.value).length
              const active = filter === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    'relative inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap',
                    active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {active ? <motion.span layoutId="roadmap-filter" className="absolute inset-0 rounded-full bg-primary" /> : null}
                  <span className="relative">{option.label}</span>
                  <span className="relative hidden font-mono text-xs tabular-nums opacity-60 sm:inline">{count}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div ref={trackRef} className="relative mt-14">
          <div aria-hidden="true" className="absolute top-4 bottom-4 left-4 w-px bg-border lg:left-[calc(10rem+2.5rem+1rem)]">
            <motion.div style={{ scaleY: reduce ? 1 : scrollYProgress }} className="h-full w-full origin-top bg-foreground/60" />
          </div>
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((period) => (
              <Period
                key={period.id}
                period={period}
                isVoted={(id) => voted.has(id)}
                onVote={toggleVote}
                onOpen={openItem}
                labels={copy}
                statusLabels={statuses}
                reduce={reduce}
                showVotes={showVotes}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {open && selected ? (
          <motion.div
            className="fixed inset-0 z-[70] grid place-items-center p-3 sm:p-6"
            data-lenis-prevent
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false)
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button type="button" aria-label={copy.closeDetails} className="absolute inset-0 bg-foreground/15 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: 'blur(4px)' }}
              transition={reduce ? { duration: 0 } : { duration: 0.22, ease: EASE_IN }}
              aria-label={selected.title}
              className="relative z-10 max-h-[88svh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-3xl border border-border bg-background"
            >
              <Details
                item={selected}
                voted={voted.has(selected.id)}
                onVote={() => toggleVote(selected.id)}
                onClose={() => setOpen(false)}
                labels={copy}
                statusLabels={statuses}
                reduce={reduce}
                showVotes={showVotes}
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  )
}
