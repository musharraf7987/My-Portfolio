"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { cn } from '@/lib/utils'
import { reducedMotionStore, useAutoTheme } from './use-auto-theme'

const SPINNER = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']
const TONES = new Set(['muted', 'dim', 'accent', 'success', 'warning', 'error', 'info', 'bold'])
const MARKUP = /\[([a-z]+)\]([\s\S]*?)\[\/\]/g

const DEFAULT_SCRIPT = [
  { type: 'command', text: 'npm create acme@latest my-app' },
  {
    type: 'spinner',
    text: 'Scaffolding project',
    duration: 1300,
    done: 'Created [bold]my-app[/] [muted]in 1.3s[/]',
  },
  {
    type: 'spinner',
    text: 'Installing dependencies',
    duration: 2100,
    done: 'Installed 214 packages [muted]in 2.1s[/]',
  },
  { type: 'output', lines: ['', '[muted]Next steps[/]', '  cd my-app', '  npm run dev', ''] },
  { type: 'command', text: 'cd my-app && npm run dev' },
  {
    type: 'output',
    lines: [
      '',
      '  [accent]acme[/] [bold]4.2.0[/]',
      '  [muted]Local[/]    [info]http://localhost:3000[/]',
      '  [muted]Network[/]  [info]http://192.168.1.24:3000[/]',
      '',
      '[success]✓[/] Ready in 812ms',
    ],
  },
]

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const num = (value, fallback) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback)
const stripMarkup = (text) => text.replace(MARKUP, '$2')

const subscribeNoHover = (cb) => {
  const mq = window.matchMedia('(hover: none)')
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const getNoHover = () => window.matchMedia('(hover: none)').matches

const freshState = () => ({
  step: 0,
  time: 0,
  phase: 'start',
  rows: [],
  nextId: 1,
  delays: [],
  total: 0,
  shown: 0,
  curve: [],
  fade: 0,
  notified: false,
})

const parseMarkup = (text) => {
  const parts = []
  const re = new RegExp(MARKUP.source, 'g')
  let last = 0
  let match
  while ((match = re.exec(text))) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) })
    parts.push({ text: match[2], tone: TONES.has(match[1]) ? match[1] : undefined })
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last) })
  return parts
}

const CopyIcon = ({ done }) =>
  done ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
      <path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" />
    </svg>
  )

const TerminalReplay = forwardRef(function TerminalReplay(
  {
    script = DEFAULT_SCRIPT,
    title = 'my-app — zsh',
    prompt = '❯',
    directory = '~',
    chrome = 'window',
    frame = 'inset',
    dots = 'mono',
    theme = 'auto',
    accentColor,
    windowColor,
    textColor,
    fontFamily,
    fontSize = 13,
    lineHeight = 1.7,
    height = 360,
    radius = 16,
    typingSpeed = 26,
    variance = 0.5,
    lineDelay = 70,
    startDelay = 700,
    hold = 3200,
    loop = true,
    autoplay = true,
    cursor = 'block',
    copyable = true,
    interactive = true,
    onComplete,
    className,
    style,
  },
  ref,
) {
  const rootRef = useRef(null)
  const scrollRef = useRef(null)
  const engine = useRef(freshState())
  const [view, setView] = useState({ rows: [], fade: 0, activeCommand: false, idle: true, starting: true })
  const dark = useAutoTheme(rootRef, theme)
  const [playing, setPlaying] = useState(autoplay)
  const [copiedId, setCopiedId] = useState(-1)
  const [hoverId, setHoverId] = useState(-1)
  const [overflowing, setOverflowing] = useState(false)
  const reduced = useSyncExternalStore(...reducedMotionStore)
  const noHover = useSyncExternalStore(subscribeNoHover, getNoHover, () => false)
  const scriptKey = useMemo(() => JSON.stringify(script), [script])

  const config = { script, directory, typingSpeed, variance, lineDelay, startDelay, hold, loop, onComplete }
  const configRef = useRef(config)
  useEffect(() => {
    configRef.current = config
  })

  const publish = useCallback(() => {
    const s = engine.current
    const current = configRef.current.script[s.step]
    setView({
      rows: s.rows.map((row) => ({ ...row })),
      fade: s.fade,
      activeCommand: s.phase === 'run' && current?.type === 'command',
      idle:
        s.phase === 'start' ||
        s.phase === 'hold' ||
        s.phase === 'done' ||
        (s.phase === 'run' && current?.type === 'pause'),
      starting: s.phase === 'start',
    })
  }, [])

  const enterStep = useCallback((s) => {
    const { script: steps, typingSpeed: speed, variance: vary, directory: dir } = configRef.current
    const step = steps[s.step]
    s.time = 0
    s.shown = 0
    if (!step) return
    if (step.type === 'command') {
      const base = 1000 / clamp(num(speed, 26), 2, 200)
      const v = clamp(num(vary, 0.5), 0, 1)
      const delays = []
      let t = 260 + 260 * v * Math.random()
      for (const ch of step.text) {
        let d = base * (1 + 0.7 * v * (2 * Math.random() - 1))
        if (ch === ' ') d *= 1.6
        else if (/[./\\:;,@&|=-]/.test(ch)) d *= 1.3
        if (Math.random() < 0.04 * v) d += 4 * base
        t += d
        delays.push(t)
      }
      s.delays = delays
      s.total = t + 380
      s.rows.push({ id: s.nextId++, kind: 'command', text: step.text, typed: 0, directory: step.directory ?? dir, done: false })
    } else if (step.type === 'spinner') {
      s.rows.push({ id: s.nextId++, kind: 'spinner', text: step.text, frame: 0, done: step.done ?? '', status: step.status ?? 'success', finished: false })
    } else if (step.type === 'progress') {
      const curve = [0]
      let v = 0
      for (let i = 1; i < 6; i++) {
        v = Math.min(1, v + (0.12 + 0.3 * Math.random()) * (1 - v) * 1.6)
        curve.push(v)
      }
      curve.push(1)
      s.curve = curve
      s.rows.push({ id: s.nextId++, kind: 'progress', text: step.text, value: 0, done: step.done ?? '', finished: false })
    } else if (step.type === 'clear') {
      s.rows = []
    }
  }, [])

  const advanceStep = useCallback((s, dt, skip) => {
    const { script: steps, lineDelay: delay } = configRef.current
    const step = steps[s.step]
    if (!step) return dt
    s.time += dt
    const row = s.rows[s.rows.length - 1]
    if (step.type === 'command' && row && row.kind === 'command') {
      if (skip) s.time = Math.max(s.time, s.total)
      let typed = 0
      while (typed < s.delays.length && s.delays[typed] <= s.time) typed++
      if (typed !== row.typed) row.typed = typed
      if (s.time < s.total) return -1
      row.typed = row.text.length
      row.done = true
      return skip ? 0 : s.time - s.total
    }
    if (step.type === 'output') {
      const gap = Math.max(0, num(step.delay, num(delay, 70)))
      const target = skip || gap <= 0 ? step.lines.length : Math.min(step.lines.length, Math.floor(s.time / gap) + 1)
      while (s.shown < target) {
        s.rows.push({ id: s.nextId++, kind: 'line', text: step.lines[s.shown] })
        s.shown++
      }
      const span = gap * step.lines.length
      if (s.shown < step.lines.length || (!skip && s.time < span)) return -1
      return skip ? 0 : s.time - span
    }
    if (step.type === 'spinner' && row && row.kind === 'spinner') {
      const duration = Math.max(0, num(step.duration, 1600))
      row.frame = Math.floor(s.time / 80) % SPINNER.length
      if (!skip && s.time < duration) return -1
      row.finished = true
      return skip ? 0 : s.time - duration
    }
    if (step.type === 'progress' && row && row.kind === 'progress') {
      const duration = Math.max(1, num(step.duration, 1800))
      const p = skip ? 1 : clamp(s.time / duration, 0, 1)
      const pos = p * (s.curve.length - 1)
      const i = Math.min(s.curve.length - 2, Math.floor(pos))
      const f = pos - i
      row.value = s.curve[i] + (s.curve[i + 1] - s.curve[i]) * (f * f * (3 - 2 * f))
      if (p < 1) return -1
      row.value = 1
      row.finished = true
      return skip ? 0 : s.time - duration
    }
    if (step.type === 'pause') {
      const duration = Math.max(0, num(step.duration, 1000))
      if (!skip && s.time < duration) return -1
      return skip ? 0 : s.time - duration
    }
    return skip ? 0 : s.time
  }, [])

  const tick = useCallback(
    (dt, skip = false) => {
      const s = engine.current
      const { script: steps, startDelay: start, hold: holdFor, loop: repeat } = configRef.current
      let remaining = dt
      let guard = 0
      while (guard++ < 400) {
        if (s.phase === 'done') return
        if (s.phase === 'start') {
          s.time += remaining
          const wait = Math.max(0, num(start, 700))
          if (!skip && s.time < wait) return
          remaining = skip ? 0 : s.time - wait
          s.phase = 'run'
          s.step = 0
          enterStep(s)
          if (skip) return
          continue
        }
        if (s.phase === 'hold') {
          s.time += remaining
          if (!skip && s.time < Math.max(0, num(holdFor, 3200))) return
          s.phase = 'fade'
          s.time = 0
          remaining = 0
          continue
        }
        if (s.phase === 'fade') {
          s.time += remaining
          s.fade = clamp(s.time / 420, 0, 1)
          if (s.fade < 1) return
          const next = freshState()
          next.nextId = s.nextId
          next.time = 0.6 * Math.max(0, num(start, 700))
          Object.assign(s, next)
          return
        }
        if (s.step >= steps.length) {
          if (!s.notified) {
            s.notified = true
            configRef.current.onComplete?.()
          }
          s.phase = repeat ? 'hold' : 'done'
          s.time = 0
          return
        }
        const left = advanceStep(s, remaining, skip)
        if (left < 0) return
        s.step++
        enterStep(s)
        if (skip) return
        remaining = left
      }
    },
    [enterStep, advanceStep],
  )

  const finishAll = useCallback(() => {
    const s = engine.current
    const { script: steps } = configRef.current
    if (s.phase === 'start') {
      s.phase = 'run'
      s.step = 0
      enterStep(s)
    }
    let guard = 0
    while (s.step < steps.length && guard++ < 1000) {
      advanceStep(s, 0, true)
      s.step++
      enterStep(s)
    }
    s.phase = 'done'
    s.fade = 0
  }, [enterStep, advanceStep])

  useEffect(() => {
    engine.current = freshState()
    if (reduced) finishAll()
    publish()
  }, [scriptKey, reduced, finishAll, publish])

  useEffect(() => {
    setPlaying(autoplay)
  }, [autoplay])

  useEffect(() => {
    const el = rootRef.current
    if (!el || reduced || !playing) return
    const doc = el.ownerDocument
    const win = doc.defaultView ?? window
    let visible = false
    let raf = 0
    let last = 0
    const signature = (row) =>
      row.kind === 'command'
        ? row.typed
        : row.kind === 'spinner'
          ? row.frame + 100 * Number(!!row.finished)
          : row.kind === 'progress'
            ? Math.round(100 * row.value)
            : 0
    const loopFrame = (now) => {
      raf = 0
      const dt = last ? Math.min(64, now - last) : 16
      last = now
      const s = engine.current
      const count = s.rows.length
      const before = s.rows.map(signature)
      const phase = s.phase
      const fade = s.fade
      tick(dt)
      if (
        s.rows.length !== count ||
        s.phase !== phase ||
        s.fade !== fade ||
        s.rows.some((row, i) => signature(row) !== before[i])
      ) {
        publish()
      }
      if (visible && !doc.hidden && engine.current.phase !== 'done') raf = win.requestAnimationFrame(loopFrame)
    }
    const start = () => {
      if (raf || !visible || doc.hidden || engine.current.phase === 'done') return
      last = 0
      raf = win.requestAnimationFrame(loopFrame)
    }
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting)
        if (visible) start()
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    const onVisibility = () => start()
    doc.addEventListener('visibilitychange', onVisibility)
    return () => {
      io.disconnect()
      doc.removeEventListener('visibilitychange', onVisibility)
      win.cancelAnimationFrame(raf)
    }
  }, [tick, publish, playing, reduced, scriptKey])

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (view.rows.length === 0) el.scrollTop = 0
    else {
      const max = el.scrollHeight - el.clientHeight
      if (max > 1 && Math.abs(el.scrollTop - max) > 1) el.scrollTo({ top: max, behavior: reduced ? 'auto' : 'smooth' })
    }
    const over = view.rows.length > 0 && el.scrollHeight - el.clientHeight > 1
    if (over !== overflowing) setOverflowing(over)
  }, [view, reduced, overflowing])

  const restart = useCallback(() => {
    engine.current = freshState()
    if (reduced) finishAll()
    setPlaying(true)
    publish()
  }, [publish, finishAll, reduced])

  const skip = useCallback(() => {
    const s = engine.current
    if (s.phase === 'done' || s.phase === 'hold' || s.phase === 'fade') restart()
    else {
      tick(0, true)
      publish()
    }
  }, [tick, publish, restart])

  useImperativeHandle(ref, () => ({ play: () => setPlaying(true), pause: () => setPlaying(false), restart, skip }), [restart, skip])

  const palette = dark
    ? {
        surface: windowColor || '#111113',
        frame: `color-mix(in srgb, ${windowColor || '#111113'} 94%, #ffffff)`,
        frameShadow: '0 0 0 1px rgba(255,255,255,0.06), 0 24px 60px -16px rgba(0,0,0,0.65)',
        panel: 'inset 0 0 0 1px rgba(255,255,255,0.06)',
        bar: 'rgba(255,255,255,0.025)',
        text: textColor || '#E7E7EA',
        muted: '#8C8C95',
        dim: '#5D5D66',
        accent: accentColor || '#A99BFF',
        success: '#5EDB8A',
        warning: '#F5C451',
        error: '#FF7A7A',
        info: '#7DB4FF',
        shadow: '0 0 0 1px rgba(255,255,255,0.07), 0 24px 60px -16px rgba(0,0,0,0.65)',
        dot: 'rgba(255,255,255,0.14)',
        hover: 'rgba(255,255,255,0.07)',
      }
    : {
        surface: windowColor || '#FFFFFF',
        frame: `color-mix(in srgb, ${windowColor || '#FFFFFF'} 96%, #000000)`,
        frameShadow: '0 0 0 1px rgba(0,0,0,0.05), 0 16px 40px -14px rgba(0,0,0,0.14)',
        panel: 'inset 0 0 0 1px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        bar: 'rgba(0,0,0,0.022)',
        text: textColor || '#18181B',
        muted: '#71717A',
        dim: '#A1A1AA',
        accent: accentColor || '#5227FF',
        success: '#15803D',
        warning: '#B45309',
        error: '#DC2626',
        info: '#2563EB',
        shadow: '0 0 0 1px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04), 0 16px 40px -14px rgba(0,0,0,0.16)',
        dot: 'rgba(0,0,0,0.12)',
        hover: 'rgba(0,0,0,0.05)',
      }

  const { rows, activeCommand, idle } = view
  const size = clamp(num(fontSize, 13), 9, 24)
  const leading = clamp(num(lineHeight, 1.7), 1.1, 2.4)
  const corner = clamp(num(radius, 14), 0, 40)
  const inset = frame === 'inset'
  const innerCorner = Math.max(0, corner - 4)

  const caretStyle = () => {
    const base = { display: 'inline-block', verticalAlign: 'text-bottom', background: palette.accent }
    if (cursor === 'bar') return { ...base, width: Math.max(2, Math.round(0.14 * size)), height: `${0.82 * leading}em`, marginLeft: 1 }
    if (cursor === 'underline') return { ...base, width: '0.6em', height: Math.max(2, Math.round(0.14 * size)), verticalAlign: 'baseline' }
    return { ...base, width: '0.6em', height: `${0.86 * leading}em`, opacity: 0.85 }
  }

  const enter = (el) => {
    if (!el || reduced || el.dataset.entered || typeof el.animate !== 'function') return
    el.dataset.entered = '1'
    el.animate(
      [
        { opacity: 0, transform: 'translateY(3px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 220, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
    )
  }

  const toneColor = (tone) => (tone && tone !== 'bold' ? palette[tone] : undefined)
  const renderText = (text) =>
    parseMarkup(text).map((part, i) => (
      <span key={i} style={{ color: toneColor(part.tone), fontWeight: part.tone === 'bold' ? 600 : undefined }}>
        {part.text}
      </span>
    ))

  const renderPrompt = (dir) => (
    <>
      {dir ? <span style={{ color: palette.muted }}>{dir} </span> : null}
      <span style={{ color: palette.accent, fontWeight: 600 }}>{prompt}</span>{' '}
    </>
  )

  const copyCommand = (event, row) => {
    event.stopPropagation()
    if (row.kind !== 'command') return
    const doc = rootRef.current?.ownerDocument ?? document
    const win = doc.defaultView ?? window
    const done = () => {
      setCopiedId(row.id)
      win.setTimeout(() => setCopiedId((id) => (id === row.id ? -1 : id)), 1400)
    }
    const fallback = () => {
      const area = doc.createElement('textarea')
      area.value = row.text
      area.style.cssText = 'position:fixed;opacity:0;pointer-events:none'
      doc.body.appendChild(area)
      area.select()
      try {
        doc.execCommand('copy')
      } catch {}
      area.remove()
      done()
    }
    const clipboard = win.navigator.clipboard
    if (clipboard?.writeText) clipboard.writeText(row.text).then(done, fallback)
    else fallback()
  }

  const transcript = script
    .map((step) =>
      step.type === 'command'
        ? `${step.directory ?? directory} ${prompt} ${step.text}`
        : step.type === 'output'
          ? step.lines.map(stripMarkup).join('\n')
          : step.type === 'spinner' || step.type === 'progress'
            ? stripMarkup(step.done || step.text)
            : '',
    )
    .filter(Boolean)
    .join('\n')

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={title || 'Terminal session'}
      tabIndex={interactive ? 0 : undefined}
      onClick={() => interactive && skip()}
      onKeyDown={(event) => {
        if (interactive && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          skip()
        }
      }}
      className={cn('relative isolate flex w-full flex-col overflow-hidden', className)}
      style={{
        height,
        borderRadius: corner,
        background: inset ? palette.frame : palette.surface,
        boxShadow: inset ? palette.frameShadow : palette.shadow,
        color: palette.text,
        fontFamily: fontFamily || 'var(--font-mono, ui-monospace), ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace',
        fontSize: size,
        lineHeight: leading,
        fontVariantLigatures: 'none',
        cursor: interactive ? 'pointer' : undefined,
        outline: 'none',
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
    >
      <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'pre' }}>{transcript}</span>
      {chrome !== 'none' ? (
        <div
          aria-hidden="true"
          style={{
            position: 'relative',
            flex: 'none',
            height: inset ? 38 : 40,
            display: 'flex',
            alignItems: 'center',
            padding: inset ? '0 13px' : '0 14px',
            background: inset ? 'transparent' : palette.bar,
          }}
        >
          {chrome === 'window' ? (
            <div style={{ display: 'flex', gap: 7 }}>
              {(dots === 'color' ? ['#FF5F57', '#FEBC2E', '#28C840'] : [palette.dot, palette.dot, palette.dot]).map((color, i) => (
                <span key={i} style={{ width: 11, height: 11, borderRadius: 999, background: color, opacity: dots !== 'color' || dark ? 1 : 0.9 }} />
              ))}
            </div>
          ) : null}
          {title ? (
            <div
              style={{
                position: 'absolute',
                left: 70,
                right: 70,
                textAlign: 'center',
                fontFamily: 'var(--font-sans, ui-sans-serif), ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: '0.01em',
                color: palette.muted,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                pointerEvents: 'none',
              }}
            >
              {title}
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        style={{
          position: 'relative',
          flex: '1 1 auto',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          margin: inset ? (chrome === 'none' ? 4 : '0 4px 4px') : 0,
          borderRadius: inset ? innerCorner : 0,
          background: inset ? palette.surface : 'transparent',
          boxShadow: inset ? palette.panel : 'none',
          overflow: 'hidden',
        }}
      >
        <div
          ref={scrollRef}
          aria-hidden="true"
          style={{
            position: 'relative',
            flex: '1 1 auto',
            minHeight: 0,
            overflow: 'hidden',
            padding: chrome === 'none' || inset ? '16px 18px 18px' : '12px 20px 18px',
            WebkitMaskImage: overflowing ? 'linear-gradient(to bottom, transparent 0, transparent 10px, #000 38px)' : undefined,
            maskImage: overflowing ? 'linear-gradient(to bottom, transparent 0, transparent 10px, #000 38px)' : undefined,
          }}
        >
          <div style={{ opacity: 1 - view.fade, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {rows.map((row, index) => {
              const isLast = index === rows.length - 1
              if (row.kind === 'command') {
                const typing = isLast && activeCommand && !row.done
                const canCopy = copyable && row.done
                const showCopy = noHover || hoverId === row.id || copiedId === row.id
                return (
                  <div
                    key={row.id}
                    style={{ position: 'relative', paddingRight: canCopy ? 34 : 0 }}
                    onMouseEnter={() => setHoverId(row.id)}
                    onMouseLeave={() => setHoverId((id) => (id === row.id ? -1 : id))}
                  >
                    {renderPrompt(row.directory)}
                    <span style={{ color: palette.text }}>{row.text.slice(0, row.typed)}</span>
                    {typing ? <span style={caretStyle()} /> : null}
                    {canCopy ? (
                      <button
                        type="button"
                        aria-label="Copy command"
                        onClick={(event) => copyCommand(event, row)}
                        onFocus={() => setHoverId(row.id)}
                        onBlur={() => setHoverId((id) => (id === row.id ? -1 : id))}
                        onMouseEnter={(event) => (event.currentTarget.style.background = palette.hover)}
                        onMouseLeave={(event) => (event.currentTarget.style.background = 'transparent')}
                        style={{
                          position: 'absolute',
                          right: -6,
                          top: `calc(${leading / 2}em - 13px)`,
                          boxSizing: 'border-box',
                          width: 26,
                          height: 26,
                          padding: 0,
                          display: 'grid',
                          placeItems: 'center',
                          border: 0,
                          borderRadius: 7,
                          background: 'transparent',
                          color: copiedId === row.id ? palette.success : palette.muted,
                          cursor: 'pointer',
                          opacity: showCopy ? 0.9 : 0,
                          pointerEvents: showCopy ? 'auto' : 'none',
                          transition: 'opacity 160ms ease, background-color 160ms ease, color 160ms ease',
                        }}
                      >
                        <CopyIcon done={copiedId === row.id} />
                      </button>
                    ) : null}
                  </div>
                )
              }
              if (row.kind === 'line') {
                return (
                  <div key={row.id} ref={enter}>
                    {row.text ? renderText(row.text) : '\u00a0'}
                  </div>
                )
              }
              if (row.kind === 'spinner') {
                const mark = row.status === 'error' ? '✕' : row.status === 'warning' ? '!' : '✓'
                const markColor = row.status === 'error' ? palette.error : row.status === 'warning' ? palette.warning : palette.success
                return (
                  <div key={row.id} ref={enter}>
                    {row.finished ? (
                      <>
                        <span style={{ color: markColor, fontWeight: 600 }}>{mark}</span> {renderText(row.done || row.text)}
                      </>
                    ) : (
                      <>
                        <span style={{ color: palette.accent }}>{SPINNER[row.frame]}</span>{' '}
                        <span style={{ color: palette.text }}>{renderText(row.text)}</span>
                        <span style={{ color: palette.dim }}>…</span>
                      </>
                    )}
                  </div>
                )
              }
              const filled = Math.round(22 * row.value)
              return (
                <div key={row.id} ref={enter}>
                  {row.finished && row.done ? (
                    <>
                      <span style={{ color: palette.success, fontWeight: 600 }}>✓</span> {renderText(row.done)}
                    </>
                  ) : (
                    <>
                      <span style={{ color: palette.text }}>{renderText(row.text)}</span>{' '}
                      <span style={{ color: palette.accent }}>{'━'.repeat(filled)}</span>
                      <span style={{ color: palette.dim, opacity: 0.55 }}>{'━'.repeat(22 - filled)}</span>{' '}
                      <span style={{ color: palette.muted }}>{String(Math.round(100 * row.value)).padStart(3, ' ')}%</span>
                    </>
                  )}
                </div>
              )
            })}
            {idle && !(view.starting && rows.length > 0) ? (
              <div>
                {renderPrompt(directory)}
                <span
                  ref={(el) => {
                    if (el && !reduced && typeof el.animate === 'function') {
                      el.animate(
                        [
                          { opacity: 1, offset: 0 },
                          { opacity: 1, offset: 0.5 },
                          { opacity: 0, offset: 0.5 },
                          { opacity: 0, offset: 1 },
                        ],
                        { duration: 1060, iterations: Infinity },
                      )
                    }
                  }}
                  style={caretStyle()}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
})

TerminalReplay.displayName = 'TerminalReplay'

export default TerminalReplay
