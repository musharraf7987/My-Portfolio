"use client";

import {
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { cn } from '@/lib/utils'
import { reducedMotionStore, useAutoTheme } from './use-auto-theme'

const DEFAULT_NODES = [
  { id: 'signup', title: 'New signup', description: 'Webhook trigger', status: 'maya@acme.co', icon: 'bolt' },
  { id: 'enrich', title: 'Enrich', description: 'Company lookup', status: 'Acme, 120 staff', icon: 'search' },
  { id: 'score', title: 'Score lead', description: 'AI model', status: 'Fit score 92', icon: 'sparkles' },
  { id: 'notify', title: 'Notify sales', description: 'Slack message', status: 'Posted to #deals', icon: 'chat' },
  { id: 'crm', title: 'Create deal', description: 'CRM record', status: 'Deal 4821 created', icon: 'database' },
]

const DEFAULT_EDGES = [
  ['signup', 'enrich'],
  ['enrich', 'score'],
  ['score', 'notify'],
  ['score', 'crm'],
]

const ICONS = {
  bolt: <path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  sparkles: (
    <>
      <path d="M11 3.5l1.7 4.6 4.6 1.7-4.6 1.7L11 16.1l-1.7-4.6-4.6-1.7 4.6-1.7z" />
      <path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
    </>
  ),
  chat: <path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-9l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z" />,
  database: (
    <>
      <ellipse cx="12" cy="6.5" rx="7.5" ry="3" />
      <path d="M4.5 6.5v11c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-11" />
      <path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" />
    </>
  ),
  code: <path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.5 5l-3 14" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.6 3.5 5.5 3.5 8.5s-1.1 5.9-3.5 8.5c-2.4-2.6-3.5-5.5-3.5-8.5s1.1-5.9 3.5-8.5z" />
    </>
  ),
  book: <path d="M5 17V5.5A1.5 1.5 0 0 1 6.5 4H17v13H7.5A2.5 2.5 0 0 0 5 19.5 2.5 2.5 0 0 0 7.5 22H17v-5" />,
  rocket: (
    <>
      <path d="M14.5 4.5c2.6-.6 4.6-.3 5 0 .3.4.6 2.4 0 5L12 17l-5-5z" />
      <path d="M7 12l-3.5 1 2.5 2.5M12 17l-1 3.5-2.5-2.5" />
    </>
  ),
  branch: (
    <>
      <circle cx="6" cy="5.5" r="2" />
      <circle cx="6" cy="18.5" r="2" />
      <circle cx="18" cy="8.5" r="2" />
      <path d="M6 7.5v9M18 10.5a6 6 0 0 1-6 6H8" />
    </>
  ),
  file: (
    <>
      <path d="M7 3.5h7l4 4v13H7a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 7 3.5z" />
      <path d="M14 3.5v4h4" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  layers: <path d="M12 4 3.5 8.5 12 13l8.5-4.5zM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5" />,
  cpu: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M10 3.5v3M14 3.5v3M10 17.5v3M14 17.5v3M3.5 10h3M3.5 14h3M17.5 10h3M17.5 14h3" />
    </>
  ),
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const num = (value, fallback) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback)
const r2 = (value) => Math.round(100 * value) / 100

const wirePath = (x1, y1, x2, y2, bend, vertical) => {
  if (!vertical) {
    const dy = y2 - y1
    if (Math.abs(dy) < 0.5) return { d: `M ${r2(x1)} ${r2(y1)} H ${r2(x2)}`, length: Math.abs(x2 - x1) }
    const r = Math.max(0, Math.min(10, Math.abs(dy) / 2, bend - x1, x2 - bend))
    const s = Math.sign(dy)
    return {
      d: `M ${r2(x1)} ${r2(y1)} H ${r2(bend - r)} A ${r} ${r} 0 0 ${Number(s > 0)} ${r2(bend)} ${r2(y1 + s * r)} V ${r2(y2 - s * r)} A ${r} ${r} 0 0 ${s > 0 ? 0 : 1} ${r2(bend + r)} ${r2(y2)} H ${r2(x2)}`,
      length: Math.abs(x2 - x1) + Math.abs(dy) - 4 * r + Math.PI * r,
    }
  }
  const dx = x2 - x1
  if (Math.abs(dx) < 0.5) return { d: `M ${r2(x1)} ${r2(y1)} V ${r2(y2)}`, length: Math.abs(y2 - y1) }
  const r = Math.max(0, Math.min(10, Math.abs(dx) / 2, bend - y1, y2 - bend))
  const s = Math.sign(dx)
  return {
    d: `M ${r2(x1)} ${r2(y1)} V ${r2(bend - r)} A ${r} ${r} 0 0 ${s > 0 ? 0 : 1} ${r2(x1 + s * r)} ${r2(bend)} H ${r2(x2 - s * r)} A ${r} ${r} 0 0 ${Number(s > 0)} ${r2(x2)} ${r2(bend + r)} V ${r2(y2)}`,
    length: Math.abs(y2 - y1) + Math.abs(dx) - 4 * r + Math.PI * r,
  }
}

const NodeIcon = ({ icon }) => {
  if (isValidElement(icon)) return icon
  const name = typeof icon === 'string' && icon in ICONS ? icon : 'layers'
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

const freshRun = (now) => ({
  now,
  phase: 'start',
  since: now,
  until: now + 400,
  states: {},
  fill: [],
  settled: false,
  fading: false,
  received: {},
  timers: [],
  flows: [],
  dirty: true,
})

const computeLayout = (ids, edges, width, direction, nodeWidth) => {
  const known = new Set(ids)
  const wires = edges.filter(([a, b]) => known.has(a) && known.has(b) && a !== b)
  const out = new Map(ids.map((id) => [id, []]))
  const indegree = new Map(ids.map((id) => [id, 0]))
  wires.forEach(([a, b]) => {
    out.get(a)?.push(b)
    indegree.set(b, (indegree.get(b) ?? 0) + 1)
  })
  const depth = new Map(ids.map((id) => [id, 0]))
  const queue = ids.filter((id) => (indegree.get(id) ?? 0) === 0)
  const remaining = new Map(indegree)
  while (queue.length) {
    const id = queue.shift()
    for (const next of out.get(id) ?? []) {
      depth.set(next, Math.max(depth.get(next) ?? 0, (depth.get(id) ?? 0) + 1))
      remaining.set(next, (remaining.get(next) ?? 0) - 1)
      if ((remaining.get(next) ?? 0) === 0) queue.push(next)
    }
  }
  const columns = Math.max(0, ...ids.map((id) => depth.get(id) ?? 0)) + 1
  const layers = Array.from({ length: columns }, () => [])
  ids.forEach((id) => layers[depth.get(id) ?? 0].push(id))

  const pad = width < 480 ? 12 : 16
  const inner = Math.max(0, width - 2 * pad)
  const columnWidth = columns > 1 ? (inner - (columns - 1) * 56) / columns : inner
  const horizontal = direction === 'horizontal' || (direction !== 'vertical' && columnWidth >= 136)
  const placed = []
  const byId = new Map()
  let height = 0
  let compact = false
  let gap = 0

  if (horizontal) {
    const w = clamp(Math.min(nodeWidth, columnWidth), 96, 320)
    const tallest = Math.max(...layers.map((layer) => layer.length))
    height = Math.max(62 * tallest + (tallest - 1) * 16 + 48, 158)
    const stride = columns > 1 ? (inner - w) / (columns - 1) : 0
    gap = Math.max(0, stride - w)
    layers.forEach((layer, col) => {
      const x = columns > 1 ? pad + col * stride : (width - w) / 2
      layer.forEach((id, row) => {
        const node = { id, x, y: height / 2 + (row - (layer.length - 1) / 2) * 78 - 31, w, h: 62 }
        placed.push(node)
        byId.set(id, node)
      })
    })
  } else {
    const widest = Math.max(...layers.map((layer) => layer.length))
    const fit = Math.min(nodeWidth + 40, (inner - (widest - 1) * 10) / widest)
    compact = fit < 136
    const h = compact ? 78 : 62
    gap = 36
    height = columns * h + (columns - 1) * 36 + 32
    const compactWidth = clamp(fit, 72, 320)
    layers.forEach((layer, row) => {
      const w = compact ? compactWidth : clamp(Math.min(nodeWidth + 40, (inner - (layer.length - 1) * 10) / layer.length), 72, 320)
      const start = (width - (layer.length * w + (layer.length - 1) * 10)) / 2
      layer.forEach((id, i) => {
        const node = { id, x: start + i * (w + 10), y: 16 + row * (h + 36), w, h }
        placed.push(node)
        byId.set(id, node)
      })
    })
  }

  return {
    placed,
    wires: wires.map(([from, to]) => {
      const a = byId.get(from)
      const b = byId.get(to)
      if (horizontal) {
        const x1 = a.x + a.w
        const x2 = b.x
        const bend = x2 - Math.min(gap, Math.max(0, x2 - x1)) / 2
        return { from, to, ...wirePath(x1, a.y + a.h / 2, x2, b.y + b.h / 2, bend, false) }
      }
      const y1 = a.y + a.h
      const y2 = b.y
      const bend = y2 - Math.min(gap, Math.max(0, y2 - y1)) / 2
      return { from, to, ...wirePath(a.x + a.w / 2, y1, b.x + b.w / 2, y2, bend, true) }
    }),
    height,
    vertical: !horizontal,
    compact,
  }
}

const Pipeline = forwardRef(function Pipeline(
  {
    nodes = DEFAULT_NODES,
    edges = DEFAULT_EDGES,
    direction = 'auto',
    theme = 'auto',
    accentColor,
    nodeColor,
    textColor,
    nodeWidth = 188,
    height,
    radius = 14,
    speed = 1,
    pace = 1,
    rest = 2200,
    autoplay = true,
    loop = true,
    beam = true,
    grid = false,
    interactive = true,
    onNodeComplete,
    className,
    style,
  },
  ref,
) {
  const rootRef = useRef(null)
  const flowGroupRef = useRef(null)
  const trackRefs = useRef([])
  const beamRefs = useRef([])
  const gradientRefs = useRef([])
  const lengthsRef = useRef([])
  const gid = `pl${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const run = useRef(freshRun(0))
  const kick = useRef(() => {})
  const onCompleteRef = useRef(onNodeComplete)
  const reduced = useSyncExternalStore(...reducedMotionStore)
  const [width, setWidth] = useState(0)
  const dark = useAutoTheme(rootRef, theme)
  const [playing, setPlaying] = useState(autoplay)
  const [view, setView] = useState({ states: {}, fading: false })
  const [hovered, setHovered] = useState(null)
  const graphKey = JSON.stringify([nodes.map((n) => n.id), edges, nodes.map((n) => n.duration ?? 0)])
  const settings = useRef({ nodes, speed, pace, rest, loop })

  useEffect(() => {
    onCompleteRef.current = onNodeComplete
    settings.current = { nodes, speed, pace, rest, loop }
  })

  useEffect(() => {
    setPlaying(autoplay)
  }, [autoplay])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => setWidth(el.clientWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const layout = useMemo(() => {
    if (width <= 0) return null
    const [ids, links] = JSON.parse(graphKey)
    return computeLayout(ids, links, width, direction, clamp(num(nodeWidth, 188), 96, 320))
  }, [graphKey, width, direction, nodeWidth])

  const wires = useMemo(() => layout?.wires ?? [], [layout])
  const inbound = useMemo(() => {
    const counts = {}
    wires.forEach((w) => {
      counts[w.to] = (counts[w.to] ?? 0) + 1
    })
    return counts
  }, [wires])
  const avgLength = useMemo(() => (wires.length ? wires.reduce((sum, w) => sum + w.length, 0) / wires.length : 0), [wires])

  const publish = useCallback(() => {
    const s = run.current
    if (!s.dirty) return
    s.dirty = false
    setView({ states: { ...s.states }, fading: s.fading })
  }, [])

  const step = useCallback(
    (dt) => {
      const s = run.current
      const { nodes: list, speed: flowSpeed, pace: workPace, rest: restFor, loop: repeat } = settings.current
      s.now += dt
      const now = s.now
      const setPhase = (phase, until) => {
        s.phase = phase
        s.since = now
        s.until = until
      }
      if (s.phase === 'start' && now >= s.until) {
        setPhase('run', now)
        s.received = {}
        s.fill = wires.map(() => 0)
        s.flows = []
        s.timers = []
        s.settled = false
        list.forEach((n) => {
          s.states[n.id] = 'idle'
        })
        s.dirty = true
        list
          .filter((n) => !inbound[n.id])
          .forEach((n, i) => s.timers.push({ id: n.id, at: now + 220 + 140 * i, kind: 'start' }))
      }
      if (s.phase === 'rest' && now >= s.until) {
        if (repeat) {
          setPhase('fade', now + 640)
          s.fading = true
          s.dirty = true
        } else setPhase('stopped', now)
      }
      if (s.phase === 'fade') {
        if (now >= s.since + 380 && list.some((n) => (s.states[n.id] ?? 'idle') !== 'idle')) {
          list.forEach((n) => {
            s.states[n.id] = 'idle'
          })
          s.dirty = true
        }
        if (now >= s.until) {
          s.fill = wires.map(() => 0)
          s.settled = false
          s.fading = false
          s.dirty = true
          setPhase('start', now + 360)
        }
      }
      s.flows = s.flows.filter((flow) => {
        const wire = wires[flow.edge]
        if (!wire) return false
        const t = now - flow.start
        const v = flow.velocity
        const travelled = t <= 0 ? 0 : t < 260 ? (v * t * t) / 520 : v * (t - 130)
        if (travelled < wire.length) {
          s.fill[flow.edge] = travelled / wire.length
          return true
        }
        s.fill[flow.edge] = 1
        s.received[wire.to] = (s.received[wire.to] ?? 0) + 1
        if (s.received[wire.to] >= (inbound[wire.to] ?? 0)) {
          const len = wire.length
          const arrive = v <= 0 ? 0 : len <= (260 * v) / 2 ? Math.sqrt((520 * len) / v) : len / v + 130
          s.timers.push({ id: wire.to, at: flow.start + arrive + 40, kind: 'start' })
        }
        return false
      })
      let guard = 0
      while (guard++ < 64) {
        s.timers.sort((a, b) => a.at - b.at)
        const timer = s.timers[0]
        if (!timer || timer.at > now) break
        s.timers.shift()
        const node = list.find((n) => n.id === timer.id)
        if (!node) continue
        if (timer.kind === 'start') {
          s.states[node.id] = 'running'
          s.dirty = true
          const work = num(node.duration, 1100) * clamp(num(workPace, 1), 0.2, 5)
          const jitter = 0.86 + (0.28 * ((37 * node.id.length) % 10)) / 10
          s.timers.push({ id: node.id, at: timer.at + work * jitter, kind: 'finish' })
        } else {
          s.states[node.id] = 'done'
          s.dirty = true
          onCompleteRef.current?.(node.id)
          const velocity = avgLength / (640 / clamp(num(flowSpeed, 1), 0.1, 6))
          wires.forEach((wire, i) => {
            if (wire.from === node.id && velocity > 0) s.flows.push({ edge: i, start: timer.at, velocity })
          })
        }
      }
      if (s.phase === 'run' && s.flows.length === 0 && s.timers.length === 0) setPhase('rest', now + Math.max(0, num(restFor, 2200)))
    },
    [inbound, avgLength, wires],
  )

  const paint = useCallback(() => {
    const s = run.current
    const group = flowGroupRef.current
    if (group) {
      group.style.opacity =
        s.phase === 'fade' ? String(1 - (0.5 - 0.5 * Math.cos(Math.PI * clamp((s.now - s.since) / 640, 0, 1)))) : '1'
    }
    const active = new Set(s.flows.map((f) => f.edge))
    wires.forEach((wire, i) => {
      const track = trackRefs.current[i]
      const beamEl = beamRefs.current[i]
      const gradient = gradientRefs.current[i]
      const p = clamp(s.fill[i] ?? Number(!!s.settled), 0, 1)
      if (track) track.style.strokeDashoffset = String(1 - p)
      if (!beamEl || !track) return
      const len = lengthsRef.current[i] || wire.length
      if (!active.has(i) || len <= 0) {
        beamEl.style.opacity = '0'
        return
      }
      const head = p * len
      const dash = Math.min(0.6, 28 / len)
      beamEl.style.strokeDasharray = `${dash} 2`
      beamEl.style.strokeDashoffset = String(dash - p)
      beamEl.style.opacity = String(clamp(Math.min(head / 12, (len - head) / 18), 0, 1))
      if (gradient) {
        const a = track.getPointAtLength(Math.max(0, head - 28))
        const b = track.getPointAtLength(head)
        gradient.setAttribute('x1', a.x.toFixed(2))
        gradient.setAttribute('y1', a.y.toFixed(2))
        gradient.setAttribute('x2', b.x.toFixed(2))
        gradient.setAttribute('y2', b.y.toFixed(2))
      }
    })
  }, [wires])

  useLayoutEffect(() => {
    run.current = freshRun(run.current.now)
    if (reduced) {
      const s = run.current
      JSON.parse(graphKey)[0].forEach((id) => {
        s.states[id] = 'done'
      })
      s.settled = true
      s.phase = 'stopped'
    }
    publish()
  }, [graphKey, reduced, publish])

  useLayoutEffect(() => {
    lengthsRef.current = wires.map((w, i) => trackRefs.current[i]?.getTotalLength() ?? w.length)
  }, [wires])

  useLayoutEffect(() => {
    paint()
  }, [paint, graphKey, reduced])

  useEffect(() => {
    const el = rootRef.current
    if (!el || reduced || !playing || !layout) return
    const doc = el.ownerDocument
    const win = doc.defaultView ?? window
    let inFrame = false
    let raf = 0
    let last = 0
    let visible = false
    const frame = (now) => {
      raf = 0
      inFrame = true
      const dt = last ? Math.min(64, now - last) : 16
      last = now
      step(dt)
      paint()
      publish()
      inFrame = false
      if (visible && !doc.hidden && run.current.phase !== 'stopped') raf = win.requestAnimationFrame(frame)
    }
    const start = () => {
      if (raf || inFrame || !visible || doc.hidden || run.current.phase === 'stopped') return
      last = 0
      raf = win.requestAnimationFrame(frame)
    }
    kick.current = start
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting)
        if (visible) start()
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    const onVisibility = () => start()
    doc.addEventListener('visibilitychange', onVisibility)
    return () => {
      kick.current = () => {}
      io.disconnect()
      doc.removeEventListener('visibilitychange', onVisibility)
      win.cancelAnimationFrame(raf)
    }
  }, [layout, paint, playing, publish, reduced, step])

  useImperativeHandle(
    ref,
    () => ({
      run: () => {
        const s = run.current
        s.flows = []
        s.timers = []
        s.fading = true
        s.phase = 'fade'
        s.since = s.now
        s.until = s.now + 640
        s.dirty = true
        setPlaying(true)
        kick.current()
      },
      play: () => {
        setPlaying(true)
        kick.current()
      },
      pause: () => setPlaying(false),
    }),
    [],
  )

  const accent = accentColor || (dark ? '#A99BFF' : '#5227FF')
  const palette = dark
    ? {
        surface: nodeColor || '#141416',
        ring: 'rgba(255,255,255,0.08)',
        text: textColor || '#E7E7EA',
        muted: '#8C8C95',
        accent,
        glint: `color-mix(in srgb, ${accent} 55%, #ffffff)`,
        success: '#5EDB8A',
        line: '#FFFFFF',
        lineAlpha: 0.13,
        raised: 'rgba(255,255,255,0.06)',
        grid: 'rgba(255,255,255,0.07)',
        shadow: '0 12px 28px -14px rgba(0,0,0,0.7)',
      }
    : {
        surface: nodeColor || '#FFFFFF',
        ring: 'rgba(0,0,0,0.08)',
        text: textColor || '#18181B',
        muted: '#71717A',
        accent,
        glint: `color-mix(in srgb, ${accent} 62%, #000000)`,
        success: '#15803D',
        line: '#000000',
        lineAlpha: 0.13,
        raised: 'rgba(0,0,0,0.045)',
        grid: 'rgba(0,0,0,0.08)',
        shadow: '0 1px 2px rgba(0,0,0,0.04), 0 10px 24px -14px rgba(0,0,0,0.18)',
      }
  const corner = clamp(num(radius, 14), 0, 28)
  const beamTail = `color-mix(in srgb, ${palette.accent} 34%, transparent)`
  const softRing = `color-mix(in srgb, ${palette.accent} 26%, transparent)`

  const lineage = useMemo(() => {
    if (!hovered || !interactive) return null
    const set = new Set([hovered])
    const walk = (id, forward) => {
      wires.forEach((w) => {
        const next = forward ? (w.from === id ? w.to : null) : w.to === id ? w.from : null
        if (next && !set.has(next)) {
          set.add(next)
          walk(next, forward)
        }
      })
    }
    walk(hovered, true)
    walk(hovered, false)
    return set
  }, [hovered, interactive, wires])

  const totalHeight = height ? Math.max(num(height, 0), layout?.height ?? 0) : (layout?.height ?? 220)
  const offsetY = layout ? (totalHeight - layout.height) / 2 : 0
  const summary = nodes.map((n) => n.title).join(', then ')

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={`Workflow: ${summary}`}
      className={cn('relative isolate w-full select-none', className)}
      style={{
        height: totalHeight,
        color: palette.text,
        fontFamily: 'var(--font-sans, ui-sans-serif), ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        backgroundImage: grid ? `radial-gradient(${palette.grid} 1px, transparent 1px)` : undefined,
        backgroundSize: grid ? '18px 18px' : undefined,
        backgroundPosition: grid ? 'center' : undefined,
        ...style,
      }}
    >
      {layout ? (
        <>
          <svg
            aria-hidden="true"
            width={width}
            height={layout.height}
            fill="none"
            style={{ position: 'absolute', left: 0, top: offsetY, overflow: 'visible', pointerEvents: 'none' }}
          >
            <defs>
              {wires.map((wire, i) => (
                <linearGradient
                  key={`${wire.from}-${wire.to}`}
                  id={`${gid}-${i}`}
                  ref={(el) => {
                    gradientRefs.current[i] = el
                  }}
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0" stopColor={palette.accent} stopOpacity={0} />
                  <stop offset="0.55" stopColor={palette.accent} />
                  <stop offset="1" stopColor={palette.glint} />
                </linearGradient>
              ))}
            </defs>
            <g style={{ opacity: palette.lineAlpha }}>
              {wires.map((wire) => (
                <path key={`${wire.from}-${wire.to}`} d={wire.d} stroke={palette.line} strokeWidth={1.5} />
              ))}
            </g>
            <g ref={flowGroupRef}>
              {wires.map((wire, i) => {
                const dimmed = lineage && !(lineage.has(wire.from) && lineage.has(wire.to))
                return (
                  <g key={`${wire.from}-${wire.to}`} style={{ opacity: dimmed ? 0.2 : 1, transition: 'opacity 240ms ease' }}>
                    <path
                      ref={(el) => {
                        trackRefs.current[i] = el
                      }}
                      d={wire.d}
                      pathLength={1}
                      stroke={palette.accent}
                      strokeWidth={1.5}
                      strokeDasharray="1 1"
                      strokeDashoffset={1}
                    />
                    <path
                      ref={(el) => {
                        beamRefs.current[i] = el
                      }}
                      d={wire.d}
                      pathLength={1}
                      stroke={`url(#${gid}-${i})`}
                      strokeWidth={2}
                      strokeLinecap="round"
                      style={{ opacity: 0 }}
                    />
                  </g>
                )
              })}
            </g>
          </svg>
          {layout.placed.map((box) => {
            const node = nodes.find((n) => n.id === box.id)
            const state = view.states[box.id] ?? 'idle'
            const running = state === 'running' && !view.fading
            const done = state === 'done' && !view.fading
            const faded = lineage && !lineage.has(box.id)
            const caption = state === 'done' && node.status ? node.status : state === 'running' ? 'Running' : (node.description ?? '')
            const diagonal = Math.ceil(Math.hypot(box.w, box.h)) + 6
            const ringColor = running ? (beam ? softRing : palette.accent) : done ? softRing : palette.ring
            return (
              <div
                key={box.id}
                onPointerEnter={(event) => {
                  if (interactive && event.pointerType === 'mouse') setHovered(box.id)
                }}
                onPointerLeave={() => setHovered((id) => (id === box.id ? null : id))}
                style={{
                  position: 'absolute',
                  boxSizing: 'border-box',
                  left: box.x,
                  top: box.y + offsetY,
                  width: box.w,
                  height: box.h,
                  borderRadius: corner,
                  background: palette.surface,
                  boxShadow: `0 0 0 ${running && !beam ? 1.5 : 1}px ${ringColor}, ${palette.shadow}`,
                  opacity: faded ? 0.4 : 1,
                  display: 'flex',
                  flexDirection: layout.compact ? 'column' : 'row',
                  alignItems: 'center',
                  justifyContent: layout.compact ? 'center' : undefined,
                  gap: layout.compact ? 7 : 10,
                  padding: layout.compact ? '0 8px' : '0 14px 0 11px',
                  transition: 'box-shadow 360ms ease, opacity 240ms ease',
                }}
              >
                {beam ? (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: -1,
                      borderRadius: corner + 1,
                      overflow: 'hidden',
                      pointerEvents: 'none',
                      opacity: Number(running),
                      transition: `opacity ${running ? 240 : 420}ms ease`,
                    }}
                  >
                    <span
                      ref={(el) => {
                        if (!el || reduced || el.dataset.spin || typeof el.animate !== 'function') return
                        el.dataset.spin = '1'
                        el.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 2200, iterations: Infinity })
                      }}
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        width: diagonal,
                        height: diagonal,
                        marginLeft: -diagonal / 2,
                        marginTop: -diagonal / 2,
                        background: `conic-gradient(from 0deg, transparent 0deg, transparent 170deg, ${beamTail} 250deg, ${palette.accent} 320deg, ${palette.glint} 352deg, transparent 360deg)`,
                      }}
                    />
                    <span style={{ position: 'absolute', inset: 2, borderRadius: Math.max(0, corner - 1), background: palette.surface }} />
                  </span>
                ) : null}
                <div
                  style={{
                    position: 'relative',
                    flex: 'none',
                    width: 32,
                    height: 32,
                    borderRadius: Math.max(6, corner - 5),
                    display: 'grid',
                    placeItems: 'center',
                    background: running ? `color-mix(in srgb, ${palette.accent} 16%, transparent)` : palette.raised,
                    color: running ? palette.accent : palette.text,
                    transition: 'background-color 320ms ease, color 320ms ease',
                  }}
                >
                  <NodeIcon icon={node.icon} />
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      right: -5,
                      bottom: -5,
                      width: 16,
                      height: 16,
                      borderRadius: 999,
                      display: 'grid',
                      placeItems: 'center',
                      background: palette.surface,
                      opacity: Number(done),
                      transform: done ? 'scale(1)' : 'scale(0.5)',
                      transition: 'opacity 220ms ease, transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 16 16">
                      <circle cx="8" cy="8" r="8" fill={palette.success} />
                      <path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke={palette.surface} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
                <div
                  style={{
                    position: 'relative',
                    minWidth: 0,
                    flex: layout.compact ? 'none' : '1 1 auto',
                    maxWidth: '100%',
                    textAlign: layout.compact ? 'center' : 'left',
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '-0.005em', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {node.title}
                  </div>
                  {layout.compact ? null : (
                    <div
                      key={caption}
                      ref={(el) => {
                        if (!el || reduced || el.dataset.shown || typeof el.animate !== 'function') return
                        el.dataset.shown = '1'
                        el.animate(
                          [
                            { opacity: 0, transform: 'translateY(2px)' },
                            { opacity: 1, transform: 'translateY(0)' },
                          ],
                          { duration: 260, easing: 'ease-out' },
                        )
                        if (el.dataset.shimmer) {
                          el.animate([{ backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0' }], { duration: 1500, iterations: Infinity })
                        }
                      }}
                      data-shimmer={running ? '1' : undefined}
                      style={{
                        marginTop: 2,
                        fontSize: 11.5,
                        fontWeight: 500,
                        lineHeight: 1.3,
                        color: running ? 'transparent' : state === 'done' ? palette.text : palette.muted,
                        opacity: view.fading && state !== 'idle' ? 0 : 1,
                        transition: 'opacity 360ms ease',
                        backgroundImage: running ? `linear-gradient(90deg, ${palette.muted} 35%, ${palette.text} 50%, ${palette.muted} 65%)` : undefined,
                        backgroundSize: running ? '300% 100%' : undefined,
                        backgroundPosition: running ? '100% 0' : undefined,
                        WebkitBackgroundClip: running ? 'text' : undefined,
                        backgroundClip: running ? 'text' : undefined,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {caption || ' '}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </>
      ) : null}
    </div>
  )
})

Pipeline.displayName = 'Pipeline'

export default Pipeline
