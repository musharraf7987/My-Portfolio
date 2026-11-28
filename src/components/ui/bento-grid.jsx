"use client";

import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { ArrowRight, Bell, Calendar, FileText, Share as Share2 } from '@/components/site/icons'
import { cn } from '@/lib/utils'

const files = [
  { name: 'bitcoin.pdf', body: 'Bitcoin is a cryptocurrency invented in 2008 by an unknown person or group of people using the name Satoshi Nakamoto.' },
  { name: 'finances.xlsx', body: 'A spreadsheet or worksheet is a file made of rows and columns that help sort data, arrange data easily, and calculate numerical data.' },
  { name: 'logo.svg', body: 'Scalable Vector Graphics is an Extensible Markup Language-based vector image format for two-dimensional graphics with support for interactivity and animation.' },
  { name: 'keys.gpg', body: 'GPG keys are used to encrypt and decrypt email, files, directories, and whole disk partitions and to authenticate messages.' },
  { name: 'seed.txt', body: 'A seed phrase, seed recovery phrase or backup seed phrase is a list of words which store all the information needed to recover Bitcoin funds on-chain.' },
]

const notifications = [
  { name: 'Payment received', description: 'Magic UI', time: '15m ago', icon: '💸', color: '#00C9A7' },
  { name: 'User signed up', description: 'Magic UI', time: '10m ago', icon: '👤', color: '#FFB800' },
  { name: 'New message', description: 'Magic UI', time: '5m ago', icon: '💬', color: '#FF3D71' },
  { name: 'New event', description: 'Magic UI', time: '2m ago', icon: '🗞️', color: '#1E86FF' },
]


function BentoMarquee({ children, className, pauseOnHover }) {
  return (
    <div className={cn('group flex overflow-hidden', className)}>
      <div
        className={cn(
          'flex w-max gap-4 [--duration:20s]',
          pauseOnHover && 'group-hover:[animation-play-state:paused]',
        )}
        style={{ animation: 'bento-marquee var(--duration) linear infinite' }}
      >
        {children}
        {children}
      </div>
    </div>
  )
}

function AnimatedListItem({ children }) {
  return (
    <motion.div
      layout
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1, originY: 0 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 350, damping: 40 }}
      className="mx-auto w-full"
    >
      {children}
    </motion.div>
  )
}

function AnimatedList({ children, className, delay = 1000 }) {
  const items = useMemo(() => (Array.isArray(children) ? children : [children]), [children])
  const [index, setIndex] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref)

  useEffect(() => {
    if (!inView) return
    const timeout = setTimeout(() => setIndex((current) => (current + 1) % items.length), delay)
    return () => clearTimeout(timeout)
  }, [index, delay, items.length, inView])

  // Portfolio adaptation: keep a short list mounted instead of the whole loop.
  const shown = useMemo(() => items.slice(Math.max(0, index - 4), index + 1).reverse(), [index, items])

  return (
    <div ref={ref} className={cn('flex flex-col items-center gap-4', className)}>
      <AnimatePresence>
        {shown.map((item) => (
          <AnimatedListItem key={item.key}>{item}</AnimatedListItem>
        ))}
      </AnimatePresence>
    </div>
  )
}

function Notification({ name, description, icon, color, time }) {
  return (
    <figure className="relative mx-auto min-h-fit w-full max-w-[400px] cursor-pointer overflow-hidden rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(0,0,0,.03),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)] transition-all duration-200 ease-in-out hover:scale-[103%] dark:border dark:border-white/10 dark:bg-card dark:shadow-[0_-20px_80px_-20px_#ffffff1f_inset]">
      <div className="flex flex-row items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-2xl" style={{ backgroundColor: color }}>
          <span className="text-lg">{icon}</span>
        </div>
        <div className="flex flex-col overflow-hidden">
          <figcaption className="flex flex-row items-center text-lg font-medium whitespace-pre dark:text-white">
            <span className="text-sm sm:text-lg">{name}</span>
            <span className="mx-1">·</span>
            <span className="text-xs text-gray-500">{time}</span>
          </figcaption>
          <p className="text-sm font-normal dark:text-white/60">{description}</p>
        </div>
      </div>
    </figure>
  )
}

function Notifications({ className, items = notifications }) {
  const looped = useMemo(() => Array.from({ length: 6 }, () => items).flat(), [items])
  return (
    <div className={cn('relative flex h-[500px] w-full flex-col overflow-hidden p-2', className)}>
      <AnimatedList delay={2000}>
        {looped.map((item, index) => (
          <Notification key={index} {...item} />
        ))}
      </AnimatedList>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-background" />
    </div>
  )
}

const beams = [
  { label: 'Drive', color: '#34A853' },
  { label: 'Docs', color: '#4285F4' },
  { label: 'Chat', color: '#25D366' },
  { label: 'Mail', color: '#0084FF' },
  { label: 'Notes', color: '#111111' },
]

function Integrations({ className, beams: beamItems = beams, source = 'You', hub = 'AI' }) {
  return (
    <div className={cn('relative flex h-[500px] w-full items-center justify-center overflow-hidden p-10', className)}>
      <div className="flex w-full max-w-lg items-center justify-between gap-6">
        <span className="flex size-12 items-center justify-center rounded-full border bg-background text-xs font-medium">{source}</span>
        <span className="flex size-16 items-center justify-center rounded-2xl border bg-background text-sm font-semibold shadow-sm">{hub}</span>
        <div className="flex flex-col gap-2">
          {beamItems.map((beam) => (
            <span key={beam.label} className="flex h-10 w-24 items-center gap-2 rounded-full border bg-background px-3 text-xs">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: beam.color }} />
              {beam.label}
            </span>
          ))}
        </div>
      </div>
      <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {[18, 34, 50, 66, 82].map((y, index) => (
          <path
            key={y}
            d={`M 28 50 C 40 50, 48 ${y}, 62 ${y}`}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            strokeDasharray="6 8"
          >
            <animate attributeName="stroke-dashoffset" from="0" to="-56" dur={`${2.4 + index * 0.25}s`} repeatCount="indefinite" />
          </path>
        ))}
      </svg>
    </div>
  )
}

function Month({ className }) {
  const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
  const cells = Array.from({ length: 31 }, (_, index) => index + 1)
  return (
    <div className={cn('w-72 rounded-md border bg-background p-3', className)}>
      <div className="mb-3 flex items-center justify-between px-1 text-sm font-medium">
        <span>May 2022</span>
        <span className="text-muted-foreground">11</span>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
        {days.map((day) => (
          <span key={day}>{day}</span>
        ))}
        {cells.map((day) => (
          <span
            key={day}
            className={cn(
              'flex size-8 items-center justify-center rounded-md text-foreground',
              day === 11 && 'bg-foreground text-background',
            )}
          >
            {day}
          </span>
        ))}
      </div>
    </div>
  )
}

function BentoCard({ name, className, background, Icon, description, href, cta }) {
  return (
    <div
      className={cn(
        'group relative col-span-3 flex flex-col justify-between overflow-hidden rounded-xl',
        'bg-background shadow-[0_0_0_1px_rgba(0,0,0,.03),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)]',
        'transform-gpu dark:border dark:border-white/10 dark:bg-background dark:shadow-[0_-20px_80px_-20px_#ffffff1f_inset]',
        className,
      )}
    >
      <div>{background}</div>
      <div className="p-4">
        <div className="pointer-events-none z-10 flex transform-gpu flex-col gap-1 transition-all duration-300 lg:group-hover:-translate-y-10">
          <Icon className="h-12 w-12 origin-left transform-gpu text-neutral-700 transition-all duration-300 ease-in-out group-hover:scale-75" />
          <h3 className="text-xl font-semibold text-neutral-700 dark:text-neutral-300">{name}</h3>
          <p className="max-w-lg text-neutral-400">{description}</p>
        </div>
        <div className="pointer-events-none absolute bottom-0 hidden w-full translate-y-10 transform-gpu flex-row items-center p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
          <a href={href} className="pointer-events-auto inline-flex items-center p-0 text-sm">
            {cta}
            <ArrowRight className="ms-2 h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  )
}

const features = [
  {
    Icon: FileText,
    name: 'Save your files',
    description: 'We automatically save your files as you type.',
    href: '#',
    cta: 'Learn more',
    className: 'col-span-3 lg:col-span-1',
    background: (
      <BentoMarquee pauseOnHover className="absolute top-10 [mask-image:linear-gradient(to_top,transparent_40%,#000_100%)]">
        {files.map((file) => (
          <figure
            key={file.name}
            className="relative w-32 cursor-pointer overflow-hidden rounded-xl border border-gray-950/10 bg-gray-950/[.01] p-4 blur-[1px] transition-all duration-300 ease-out hover:bg-gray-950/[.05] hover:blur-none dark:border-gray-50/10 dark:bg-gray-50/10 dark:hover:bg-gray-50/15"
          >
            <figcaption className="text-sm font-medium dark:text-white">{file.name}</figcaption>
            <blockquote className="mt-2 text-xs">{file.body}</blockquote>
          </figure>
        ))}
      </BentoMarquee>
    ),
  },
  {
    Icon: Bell,
    name: 'Notifications',
    description: 'Get notified when something happens.',
    href: '#',
    cta: 'Learn more',
    className: 'col-span-3 lg:col-span-2',
    background: (
      <Notifications className="absolute top-4 right-2 h-[300px] w-full scale-75 border-none [mask-image:linear-gradient(to_top,transparent_10%,#000_100%)] transition-all duration-300 ease-out group-hover:scale-90" />
    ),
  },
  {
    Icon: Share2,
    name: 'Integrations',
    description: 'Supports 100+ integrations and counting.',
    href: '#',
    cta: 'Learn more',
    className: 'col-span-3 lg:col-span-2',
    background: (
      <Integrations className="absolute top-4 right-2 h-[300px] border-none [mask-image:linear-gradient(to_top,transparent_10%,#000_100%)] transition-all duration-300 ease-out group-hover:scale-105" />
    ),
  },
  {
    Icon: Calendar,
    name: 'Calendar',
    description: 'Use the calendar to filter your files by date.',
    href: '#',
    cta: 'Learn more',
    className: 'col-span-3 lg:col-span-1',
    background: (
      <Month className="absolute top-10 right-0 origin-top scale-75 [mask-image:linear-gradient(to_top,transparent_40%,#000_100%)] transition-all duration-300 ease-out group-hover:scale-90" />
    ),
  },
]

export default function BentoGrid() {
  return (
    <div className="grid w-full auto-rows-[22rem] grid-cols-3 gap-4">
      <style>{`@keyframes bento-marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>
      {features.map((feature) => (
        <BentoCard key={feature.name} {...feature} />
      ))}
    </div>
  )
}

export { BentoMarquee, Notifications, Integrations, Month }
