"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore } from 'react'
import { cancelFrame, frame, motion, motionValue } from 'motion/react'
import { cn } from '@/lib/utils'
import { reducedMotionStore } from './use-auto-theme'

const HAIRLINE = 'max(0.2cqmin, 1px)'
const FINISHES = {
  titanium: ['#9C978F', '#EDEAE4'],
  black: ['#38383B', '#A6A6AB'],
  silver: ['#CBCAC6', '#FDFDFB'],
  gold: ['#B4937A', '#F4E2CF'],
  blue: ['#2F3B55', '#95A5C5'],
}
const SHADOW_CLASS =
  'pointer-events-none absolute left-1/2 top-1/2 -ml-[50cqmin] -mt-[104.6cqmin] h-[209.2cqmin] w-[100cqmin] rounded-[17.9cqmin] bg-[var(--device-shadow)] will-change-transform'

const BODY_H = 209.2
const HALF_H = 104.6
const CORNER = 17.9
const DEPTH = 5.75

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const num = (value, fallback) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback)
const fmt = (value) => (Math.abs(value) < 5e-4 ? '0' : value.toFixed(3))
const rad = (deg) => (deg * Math.PI) / 180
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const approach = (value, target, dt, tau) => value + (target - value) * (1 - Math.exp(-dt / tau))
const spring = (x, v, target, omega, dt) => {
  const d = x - target
  const decay = Math.exp(-omega * dt)
  const c = v + omega * d
  return [target + (d + c * dt) * decay, (v - omega * c * dt) * decay]
}
const softLimit = (value, center, limit) => {
  const d = value - center
  const room = Math.max(d >= 0 ? limit - center : limit + center, 1)
  return center + Math.sign(d) * room * Math.tanh(Math.abs(d) / room)
}
const softClip = (value, knee, max) => {
  const a = Math.abs(value)
  return a <= knee ? value : Math.sign(value) * (knee + (max - knee) * Math.tanh((a - knee) / (max - knee)))
}
const normalize3 = (x, y, z) => {
  const len = Math.hypot(x, y, z) || 1
  return [x / len, y / len, z / len]
}

const LIGHTS = [
  { d: normalize3(-0.6, -0.55, 0.58), w: 1.6, lo: Math.cos(rad(42)), hi: Math.cos(rad(10)) },
  { d: normalize3(0.92, -0.18, -0.35), w: 1.7, lo: Math.cos(rad(26)), hi: Math.cos(rad(5)) },
  { d: normalize3(-0.95, 0.05, -0.3), w: 1.1, lo: Math.cos(rad(28)), hi: Math.cos(rad(6)) },
  { d: normalize3(0.15, -0.97, 0.18), w: 1.3, lo: Math.cos(rad(38)), hi: Math.cos(rad(12)) },
]
const KEY_LIGHT = LIGHTS[0].d

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)
const rgbToOklab = ([r0, g0, b0]) => {
  const r = toLinear(r0)
  const g = toLinear(g0)
  const b = toLinear(b0)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
const oklabToRgb = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

const parseColor = (input, doc, fallback) => {
  const value = input.trim()
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(value)
  if (short) return [1, 2, 3].map((i) => parseInt(short[i] + short[i], 16) / 255)
  const long = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i.exec(value)
  if (long) return [1, 2, 3].map((i) => parseInt(long[i], 16) / 255)
  try {
    const canvas = doc.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return fallback
    ctx.fillStyle = '#010203'
    ctx.fillStyle = value
    if (ctx.fillStyle === '#010203') return fallback
    ctx.fillRect(0, 0, 1, 1)
    const d = ctx.getImageData(0, 0, 1, 1).data
    return [d[0] / 255, d[1] / 255, d[2] / 255]
  } catch {
    return fallback
  }
}

const buildRamp = (stops) =>
  Array.from({ length: 64 }, (_, i) => {
    const t = i / 63
    let k = 0
    while (k < stops.length - 2 && t > stops[k + 1][0]) k++
    const [t0, c0] = stops[k]
    const [t1, c1] = stops[k + 1]
    const rgb = oklabToRgb(mix3(c0, c1, clamp((t - t0) / (t1 - t0), 0, 1)))
    return `#${rgb
      .map((c) =>
        Math.round(255 * clamp(c, 0, 1))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')}`
  })

const CONTROL_RAMP = buildRamp(
  [
    [0, [0.012, 0.016, 0.02]],
    [0.3, [0.04, 0.047, 0.063]],
    [0.6, [0.09, 0.1, 0.133]],
    [0.85, [0.235, 0.259, 0.314]],
    [1, [0.553, 0.584, 0.651]],
  ].map(([t, c]) => [t, rgbToOklab(c)]),
)
const sampleRamp = (ramp, light) => ramp[Math.round(clamp(1 - Math.exp(-(1.4 * Math.max(light, 0))), 0, 1) * (ramp.length - 1))]

const BUTTONS = [
  { side: -1, top: 36, length: 8 },
  { side: -1, top: 54, length: 15 },
  { side: -1, top: 75, length: 15 },
  { side: 1, top: 58, length: 23 },
]

const FACETS = (() => {
  const list = []
  const add = (key, kind, x, y, length, thickness, angle, sweep = 0) => {
    list.push({
      key,
      kind,
      x,
      y,
      angle,
      length,
      sweep,
      style: {
        width: `${fmt(length)}cqmin`,
        height: `${fmt(thickness)}cqmin`,
        marginLeft: `${fmt(-length / 2)}cqmin`,
        marginTop: `${fmt(-thickness / 2)}cqmin`,
        transform: `translate3d(${fmt(x)}cqmin, ${fmt(y)}cqmin, 0) rotateZ(${fmt(angle - 90)}deg) rotateX(-90deg)`,
      },
    })
  }
  for (const edge of [
    { name: 'left', x: 0, y: 0, dx: 0, dy: 1, span: BODY_H - 2 * CORNER, count: 8, angle: 180 },
    { name: 'right', x: 100, y: 0, dx: 0, dy: 1, span: BODY_H - 2 * CORNER, count: 8, angle: 0 },
    { name: 'top', x: 0, y: 0, dx: 1, dy: 0, span: 100 - 2 * CORNER, count: 4, angle: 270 },
    { name: 'bottom', x: 0, y: BODY_H, dx: 1, dy: 0, span: 100 - 2 * CORNER, count: 4, angle: 90 },
  ]) {
    const seg = edge.span / edge.count
    for (let i = 0; i < edge.count; i++) {
      const p = CORNER + (i + 0.5) * seg
      add(`${edge.name}-${i}`, 'band', edge.dx ? p : edge.x, edge.dy ? p : edge.y, seg + 0.3, 2 * DEPTH, edge.angle)
    }
  }
  const arcLen = 2 * CORNER * Math.tan(rad(3.75)) + 0.45
  ;[
    [CORNER, CORNER, 180],
    [100 - CORNER, CORNER, 270],
    [100 - CORNER, BODY_H - CORNER, 0],
    [CORNER, BODY_H - CORNER, 90],
  ].forEach(([cx, cy, start], c) => {
    for (let i = 0; i < 12; i++) {
      const a = start + (i + 0.5) * 7.5
      add(`arc-${c}-${i}`, 'band', cx + CORNER * Math.cos(rad(a)), cy + CORNER * Math.sin(rad(a)), arcLen, 2 * DEPTH, a, 7.5)
    }
  })
  BUTTONS.forEach(({ side, top, length }, i) => {
    const capX = side < 0 ? -0.45 : 100.45
    add(`key-${i}`, 'key', side < 0 ? -0.9 : 100.9, top + length / 2, length, 4.2, side < 0 ? 180 : 0)
    add(`cap-${i}-top`, 'cap', capX, top + 0.02, 1, 4.2, 270)
    add(`cap-${i}-bottom`, 'cap', capX, top + length - 0.02, 1, 4.2, 90)
  })
  add('control', 'control', 100.16, 132, 14, 3.6, 0)
  return list
})()

const FRONT_KEYS = BUTTONS.map(({ side, top, length }, i) => ({
  key: `front-${i}`,
  side,
  y: top + length / 2,
  style: {
    left: `${fmt(side < 0 ? -0.9 : 99.7)}cqmin`,
    top: `${fmt(top)}cqmin`,
    width: `${fmt(1.2)}cqmin`,
    height: `${fmt(length)}cqmin`,
    borderRadius: side < 0 ? '0.6cqmin 0 0 0.6cqmin' : '0 0.6cqmin 0.6cqmin 0',
    transform: `translateZ(${fmt(2.05)}cqmin)`,
  },
}))

const RINGS = [
  { alpha: 80, gain: 1.35, floor: 0.55, rough: 0.15, inset: '0', radius: `${CORNER}cqmin` },
  { alpha: 52, gain: 1.1, floor: 0, rough: 0.22, inset: HAIRLINE, radius: `calc(${CORNER}cqmin - ${HAIRLINE})` },
  { alpha: 12, gain: 1, floor: 0, rough: 0.55, inset: '1cqmin', radius: '16.9cqmin' },
].map((ring) => {
  const r = ring.radius
  const mid = `calc(100% - 2 * ${r})`
  return {
    ...ring,
    style: {
      inset: ring.inset,
      borderRadius: r,
      backgroundSize: `${r} ${r}, ${r} ${r}, ${r} ${r}, ${r} ${r}, ${mid} ${r}, ${r} ${mid}, ${mid} ${r}, ${r} ${mid}`,
      backgroundPosition: `0 0, 100% 0, 100% 100%, 0 100%, ${r} 0, 100% ${r}, ${r} 100%, 0 ${r}`,
    },
  }
})

const CORNERS = [
  { cx: -32.1, cy: CORNER - HALF_H, start: 180, from: 270, at: '100% 100%' },
  { cx: 32.1, cy: CORNER - HALF_H, start: 270, from: 0, at: '0% 100%' },
  { cx: 32.1, cy: HALF_H - CORNER, start: 0, from: 90, at: '0% 0%' },
  { cx: -32.1, cy: HALF_H - CORNER, start: 90, from: 180, at: '100% 0%' },
]
const SIDES = [
  { phi: 270, a: 0, b: 1, mx: 0, my: CORNER - HALF_H, dir: 90 },
  { phi: 0, a: 1, b: 2, mx: 32.1, my: 0, dir: 180 },
  { phi: 90, a: 3, b: 2, mx: 0, my: HALF_H - CORNER, dir: 90 },
  { phi: 180, a: 0, b: 3, mx: -32.1, my: 0, dir: 180 },
]
const PROFILES = {
  band: [
    [72, 0],
    [42, 6],
    [12, 16],
    [0, 50],
    [-12, 84],
    [-42, 94],
    [-72, 100],
  ],
  key: [
    [48, 0],
    [20, 18],
    [0, 50],
    [-20, 82],
    [-48, 100],
  ],
  cap: [
    [40, 0],
    [0, 50],
    [-40, 100],
  ],
  control: [
    [30, 0],
    [0, 50],
    [-30, 100],
  ],
}

const drift = (t, amount) => ({
  x: amount * (1.5 * Math.sin(0.69 * t + 0.6) + 0.45 * Math.sin(1.27 * t + 2.1)),
  y: amount * (2.6 * Math.sin(0.53 * t) + 0.7 * Math.sin(1.13 * t + 1.3)),
  z: 0.45 * amount * Math.sin(0.41 * t + 1.9),
  lift: 0.22 * amount * (1 + Math.sin(0.83 * t + 0.4)),
})
const effectivePose = (pose) => ({
  x: softClip(pose.x + (1 - pose.appear) * 16, 40, 62),
  y: softClip(pose.y, 55, 76),
  z: pose.z,
})

const applyPose = (mv, pose, settings, lightPage) => {
  const { x, y, z } = effectivePose(pose)
  const drop = (1 - pose.appear) * 12
  const height = Math.max(pose.height, 0)
  const presence = smoothstep(0, 0.55, pose.appear)
  const sx = -(3.2 * Math.sin(rad(y)))
  const sy = 3.2 * Math.sin(rad(x))
  const squash = `scale(${fmt(Math.max(Math.cos(rad(y)), 0.25))}, ${fmt(Math.max(Math.cos(rad(x)), 0.25))})`
  const shadow = clamp(settings.shadow, 0, 2) * (lightPage ? 0.7 : 1)
  const facing = Math.cos(rad(x)) * Math.cos(rad(y))
  mv.body.set(`translate3d(0, ${fmt(drop)}cqmin, ${fmt(7 * height)}cqmin) rotateX(${fmt(x)}deg) rotateY(${fmt(y)}deg) rotateZ(${fmt(z)}deg)`)
  mv.presence.set(presence)
  mv.soft.set(`translate3d(${fmt(1.4 * sx)}cqmin, ${fmt(drop + 5.5 + 6 * height + 1.4 * sy)}cqmin, 0) ${squash} rotate(${fmt(z)}deg) scale(${fmt(0.93 + 0.04 * height)})`)
  mv.softOpacity.set(0.44 * shadow * (1 - 0.15 * Math.min(height, 1.5)) * presence)
  mv.tight.set(`translate3d(${fmt(0.6 * sx)}cqmin, ${fmt(drop + 1.4 + 2.4 * height + 0.6 * sy)}cqmin, 0) ${squash} rotate(${fmt(z)}deg) scale(${fmt(0.985 - 0.015 * height)})`)
  mv.tightOpacity.set(0.58 * shadow * Math.max(1 - 0.85 * height, 0) * presence)
  mv.glare.set(`rotate(${fmt(-z)}deg) translate3d(${fmt(2.1 * y)}cqmin, ${fmt(-(2.1 * x))}cqmin, 0)`)
  mv.glareOpacity.set((clamp(settings.reflection, 0, 2) / 2) * (1 + 4 * Math.pow(Math.max(1 - facing, 0), 1.5)))
  mv.content.set(`rotate(${fmt(-pose.turn)}deg)`)
  mv.wake.set(1 - smoothstep(0.3, 0.95, pose.appear))
}

const restPose = (s) => {
  const d = drift(0, s.reduced ? 0 : s.float)
  const turn = s.landscape ? -90 : 0
  return {
    x: s.restX + d.x,
    y: s.restY + d.y,
    z: turn + s.restZ + d.z,
    turn,
    height: d.lift,
    appear: s.intro && !s.reduced ? 0 : 1,
  }
}

let colorCtx = null
const toRgbString = (color) => {
  if (!color || /^rgba?\(/i.test(color)) return color
  if (!colorCtx) colorCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!colorCtx) return color
  colorCtx.fillStyle = '#010203'
  colorCtx.fillStyle = color
  if (String(colorCtx.fillStyle) === '#010203' && color.trim().toLowerCase() !== '#010203') return color
  colorCtx.clearRect(0, 0, 1, 1)
  colorCtx.fillRect(0, 0, 1, 1)
  const d = colorCtx.getImageData(0, 0, 1, 1).data
  return d[3] === 255 ? `rgb(${d[0]}, ${d[1]}, ${d[2]})` : `rgba(${d[0]}, ${d[1]}, ${d[2]}, ${Math.round((d[3] / 255) * 1000) / 1000})`
}

function createDeviceEngine(root, scroller, mv, settingsRef) {
  const doc = root.ownerDocument
  const win = doc.defaultView ?? window
  const pick = (attr) =>
    Array.from(root.querySelectorAll(`[${attr}]`)).map((el) => ({ el, index: Number(el.getAttribute(attr) ?? 0), image: '', blend: '' }))
  const rings = pick('data-device-ring')
  const facets = pick('data-device-facet')
  const fronts = pick('data-device-front')
  const init = settingsRef.current

  let rx = init.restX
  let ry = init.restY
  let vx = 0
  let vy = 0
  let rz = init.restZ
  let vz = 0
  let turn = init.landscape ? -90 : 0
  let vTurn = 0
  let lift = 0
  let vLift = 0
  let appear = init.intro && !init.reduced ? 0 : 1
  let vAppear = 0
  let engaged = 0
  let floatAmount = init.reduced ? 0 : init.float
  let clock = 0
  let wobble = drift(0, floatAmount)
  let hovering = false
  let pointerX = 0
  let pointerY = 0
  let press = null
  let dragging = false
  let dragX = 0
  let dragY = 0
  let settling = false
  let scrollTarget = 0
  let scrolling = false
  let visible = false
  let running = false
  let destroyed = false
  let lastTick = 0
  let metalKey = ''
  let ramp = []
  let lastAngles = [NaN, 0, 0]
  let lightPage = false
  let lastPageCheck = -Infinity

  const checkPage = (now) => {
    if (now - lastPageCheck < 1200) return
    lastPageCheck = now
    const light = (() => {
      let node = root.parentElement
      while (node) {
        const m = toRgbString(win.getComputedStyle(node).backgroundColor).match(/rgba?\(([^)]+)\)/)
        if (m) {
          const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
          if (parts.length < 4 || parts[3] > 0.05) return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2] > 140
        }
        node = node.parentElement
      }
      return !win.matchMedia('(prefers-color-scheme: dark)').matches
    })()
    if (light === lightPage && root.dataset.devicePage) return
    lightPage = light
    root.dataset.devicePage = lightPage ? 'light' : 'dark'
  }

  const updateRamp = () => {
    const s = settingsRef.current
    const key = `${s.metal}|${s.shine}`
    if (key === metalKey) return false
    metalKey = key
    const metal = parseColor(s.metal, doc, [0.6, 0.6, 0.6])
    const shine = s.shine ? parseColor(s.shine, doc, [0.9, 0.9, 0.9]) : oklabToRgb(mix3(rgbToOklab(metal), [1, 0, 0], 0.62))
    const a = rgbToOklab(metal)
    const b = rgbToOklab(shine)
    ramp = buildRamp([
      [0, mix3(a, [0, 0, 0], 0.72)],
      [0.25, mix3(a, [0, 0, 0], 0.4)],
      [0.5, a],
      [0.78, b],
      [1, mix3(b, [1, 0, 0], 0.6)],
    ])
    return true
  }

  const paintSurface = (entry, image, blend = '') => {
    if (entry.image !== image) {
      entry.image = image
      entry.el.style.backgroundImage = image
    }
    if (blend && entry.blend !== blend) {
      entry.blend = blend
      entry.el.style.setProperty('--device-b', blend)
    }
  }

  const shadeMetal = (ax, ay, az, force) => {
    if (!force && Math.abs(ax - lastAngles[0]) + Math.abs(ay - lastAngles[1]) + Math.abs(az - lastAngles[2]) < 0.2) return
    lastAngles = [ax, ay, az]
    const cx = Math.cos(rad(ax))
    const sx = Math.sin(rad(ax))
    const cy = Math.cos(rad(ay))
    const sy = Math.sin(rad(ay))
    const cz = Math.cos(rad(az))
    const sz = Math.sin(rad(az))
    const rotate = (x, y, z) => {
      const a = x * cz - y * sz
      const b = x * sz + y * cz
      const c = -a * sy + z * cy
      return [a * cy + z * sy, b * cx - c * sx, b * sx + c * cx]
    }
    let facing = 0
    const light = (nx, ny, nz, px, py, pz, rough) => {
      const n = rotate(nx, ny, nz)
      const p = rotate(px, py, pz)
      const view = normalize3(-p[0], -p[1], 520 - p[2])
      const dot = n[0] * view[0] + n[1] * view[1] + n[2] * view[2]
      facing = dot
      const rx2 = 2 * dot * n[0] - view[0]
      const ry2 = 2 * dot * n[1] - view[1]
      const rz2 = 2 * dot * n[2] - view[2]
      let spec = 0.12 - 0.12 * ry2
      for (const l of LIGHTS) {
        const r = rx2 * l.d[0] + ry2 * l.d[1] + rz2 * l.d[2]
        if (r > l.lo) spec += l.w * smoothstep(l.lo, l.hi, r)
      }
      const diffuse = 0.16 + 0.5 * Math.max(n[0] * KEY_LIGHT[0] + n[1] * KEY_LIGHT[1] + n[2] * KEY_LIGHT[2], 0) + 0.18 * (0.5 - 0.5 * n[1])
      return spec + (diffuse - spec) * rough
    }
    for (const entry of rings) {
      const ring = RINGS[entry.index]
      if (!ring) continue
      const sa = Math.sin(rad(ring.alpha))
      const ca = Math.cos(rad(ring.alpha))
      const tone = (phi, px, py) => sampleRamp(ramp, Math.max(light(sa * Math.cos(rad(phi)), sa * Math.sin(rad(phi)), ca, px, py, DEPTH, ring.rough) * ring.gain, ring.floor))
      const layers = CORNERS.map((c) => {
        const stops = [0, 1, 2, 3, 4, 5, 6].map((k) => `${tone(c.start + 15 * k, c.cx, c.cy)} ${15 * k}deg`)
        return `conic-gradient(from ${c.from}deg at ${c.at}, ${stops.join(', ')})`
      })
      for (const side of SIDES) {
        const a = CORNERS[side.a]
        const b = CORNERS[side.b]
        layers.push(`linear-gradient(${side.dir}deg, ${tone(side.phi, a.cx, a.cy)}, ${tone(side.phi, side.mx, side.my)}, ${tone(side.phi, b.cx, b.cy)})`)
      }
      paintSurface(entry, layers.join(', '))
    }
    for (const entry of facets) {
      const facet = FACETS[entry.index]
      if (!facet) continue
      const nx = Math.cos(rad(facet.angle))
      const ny = Math.sin(rad(facet.angle))
      const px = facet.x - 50
      const py = facet.y - HALF_H
      light(nx, ny, 0, px, py, 0, 0)
      if (facing < -0.05) continue
      const palette = facet.kind === 'control' ? CONTROL_RAMP : ramp
      const rough = facet.kind === 'band' ? 0.3 : facet.kind === 'control' ? 0.08 : 0.2
      const gain = facet.kind === 'key' ? 1.15 : 1
      const gradient = (side) => {
        const a = rad(facet.angle - (side * facet.sweep) / 2)
        const ca = Math.cos(a)
        const sa = Math.sin(a)
        const shift = (side * facet.length) / 2
        const stops = PROFILES[facet.kind].map(([tilt, at]) => {
          const t = rad(tilt)
          const l = light(ca * Math.cos(t), sa * Math.cos(t), Math.sin(t), px + shift * ny, py - shift * nx, 0, rough)
          return `${sampleRamp(palette, l * gain)} ${at}%`
        })
        return `linear-gradient(180deg, ${stops.join(', ')})`
      }
      if (facet.kind === 'band') paintSurface(entry, gradient(-1), gradient(1))
      else paintSurface(entry, gradient(0))
    }
    for (const entry of fronts) {
      const key = FRONT_KEYS[entry.index]
      if (!key) continue
      const px = 50.4 * key.side
      const py = key.y - HALF_H
      const outer = sampleRamp(ramp, 1.1 * light(key.side * Math.sin(rad(70)), 0, Math.cos(rad(70)), px, py, 2.1, 0.25))
      const inner = sampleRamp(ramp, light(key.side * Math.sin(rad(20)), 0, Math.cos(rad(20)), px, py, 2.1, 0.25))
      paintSurface(entry, key.side < 0 ? `linear-gradient(90deg, ${outer}, ${inner})` : `linear-gradient(90deg, ${inner}, ${outer})`)
    }
  }

  const stop = () => {
    if (!running) return
    running = false
    cancelFrame(tick)
    lastTick = 0
  }
  const start = () => {
    if (destroyed || running || !visible || doc.hidden) return
    running = true
    lastTick = 0
    frame.update(tick, true)
  }

  function tick() {
    if (destroyed) return
    const now = performance.now()
    const dt = lastTick && now - lastTick < 100 ? clamp((now - lastTick) / 1000, 0, 0.05) : 1 / 60
    lastTick = now
    const s = settingsRef.current
    const reduced = s.reduced
    checkPage(now)
    const recolored = updateRamp()
    if (reduced) {
      appear = 1
      vAppear = 0
    } else if (appear < 1) {
      ;[appear, vAppear] = spring(appear, vAppear, 1, 6.2, dt)
      if (Math.abs(1 - appear) < 5e-4 && Math.abs(vAppear) < 0.001) {
        appear = 1
        vAppear = 0
      }
    }
    const following = !reduced && s.interactive && s.follow && hovering
    const active = dragging || following
    engaged = reduced ? 0 : approach(engaged, Number(!!active), dt, 0.32)
    const floatGoal = reduced ? 0 : s.float * (1 - engaged)
    floatAmount = reduced ? 0 : approach(floatAmount, floatGoal, dt, 0.45)
    if (!reduced && !s.paused) clock += dt
    wobble = drift(clock, floatAmount)
    let targetX = s.restX
    let targetY = s.restY
    if (dragging) {
      targetX = dragX
      targetY = dragY
    } else if (following) {
      targetX = s.restX - pointerY * s.tilt
      targetY = s.restY + pointerX * s.tilt
    }
    const targetTurn = s.landscape ? -90 : 0
    const targetLift = s.lift * (dragging ? 1.2 : engaged)
    if (reduced) {
      rx = targetX
      ry = targetY
      vx = 0
      vy = 0
      rz = s.restZ
      vz = 0
      turn = targetTurn
      vTurn = 0
      lift = 0
      vLift = 0
    } else {
      const stiffness = dragging ? 24 : settling ? 6.5 : 8.5
      ;[rx, vx] = spring(rx, vx, targetX, stiffness, dt)
      ;[ry, vy] = spring(ry, vy, targetY, stiffness, dt)
      ;[rz, vz] = spring(rz, vz, s.restZ, 7, dt)
      ;[turn, vTurn] = spring(turn, vTurn, targetTurn, 7, dt)
      ;[lift, vLift] = spring(lift, vLift, targetLift, 9, dt)
    }
    if (settling && Math.abs(rx - targetX) + Math.abs(ry - targetY) < 0.3 && Math.abs(vx) + Math.abs(vy) < 3) settling = false
    const pose = {
      x: rx + wobble.x,
      y: ry + wobble.y,
      z: turn + rz + wobble.z,
      turn,
      height: lift + wobble.lift,
      appear,
    }
    applyPose(mv, pose, s, lightPage)
    const eff = effectivePose(pose)
    shadeMetal(eff.x, eff.y, eff.z, recolored)
    if (scrolling && scroller) {
      const next = approach(scroller.scrollTop, scrollTarget, dt, 0.11)
      if (Math.abs(scrollTarget - next) < 0.5) {
        scroller.scrollTop = scrollTarget
        scrolling = false
      } else scroller.scrollTop = next
    }
    const moving =
      Math.abs(rx - targetX) + Math.abs(ry - targetY) + Math.abs(vx) + Math.abs(vy) > 0.01 ||
      Math.abs(rz - s.restZ) + Math.abs(vz) + Math.abs(turn - targetTurn) + Math.abs(vTurn) > 0.01 ||
      Math.abs(lift - targetLift) + Math.abs(vLift) > 0.001 ||
      appear < 1 ||
      Math.abs(engaged - Number(!!active)) > 0.001 ||
      Math.abs(floatAmount - floatGoal) > 0.001
    const floating = !reduced && !s.paused && floatAmount > 0.001
    if (!(visible && !doc.hidden && (floating || moving || scrolling || dragging))) stop()
  }

  const localPointer = (event) => {
    const r = root.getBoundingClientRect()
    return {
      x: clamp(((event.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1, -1, 1),
      y: clamp(((event.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1, -1, 1),
      size: Math.max(Math.min(r.width, r.height), 80),
    }
  }

  const release = (tapped) => {
    const p = press
    press = null
    if (!p) return
    if (dragging) {
      dragging = false
      settling = true
      try {
        if (root.hasPointerCapture(p.id)) root.releasePointerCapture(p.id)
      } catch {}
      start()
      return
    }
    const s = settingsRef.current
    if (!tapped || !s.interactive || s.reduced || performance.now() - p.time > 450) return
    vy += 120 * p.nx
    vx -= 120 * p.ny
    settling = true
    start()
  }

  const onPointerDown = (event) => {
    const s = settingsRef.current
    if (!s.interactive || s.reduced || press || (event.pointerType === 'mouse' && event.button !== 0)) return
    const p = localPointer(event)
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now(), nx: p.x, ny: p.y, size: p.size, rx, ry }
  }
  const onPointerMove = (event) => {
    const s = settingsRef.current
    if (press && event.pointerId === press.id) {
      const dx = event.clientX - press.x
      const dy = event.clientY - press.y
      if (!dragging && s.drag && s.interactive && !s.reduced && Math.hypot(dx, dy) > (event.pointerType === 'touch' ? 8 : 4)) {
        dragging = true
        settling = false
        rx += wobble.x
        ry += wobble.y
        rz += wobble.z
        lift += wobble.lift
        floatAmount = 0
        engaged = 1
        wobble = drift(clock, 0)
        press.rx = rx
        press.ry = ry
        press.x = event.clientX
        press.y = event.clientY
        try {
          root.setPointerCapture(event.pointerId)
        } catch {}
      }
      if (dragging) {
        const k = 100 / press.size
        dragY = softLimit(press.ry + (event.clientX - press.x) * k, s.restY, 70)
        dragX = softLimit(press.rx - (event.clientY - press.y) * k * 0.8, s.restX, 45)
        start()
        return
      }
    }
    if (event.pointerType === 'touch') return
    const p = localPointer(event)
    pointerX = p.x
    pointerY = p.y
    hovering = true
    start()
  }
  const onPointerUp = (event) => {
    if (press && event.pointerId === press.id) release(true)
  }
  const onPointerCancel = (event) => {
    if (press && event.pointerId === press.id) release(false)
  }
  const onLostCapture = (event) => {
    if (dragging && press && event.pointerId === press.id) release(false)
  }
  const onPointerLeave = (event) => {
    if (event.pointerType === 'touch') return
    hovering = false
    start()
  }
  const onBlur = () => {
    if (press) release(false)
    hovering = false
    start()
  }
  const onWheel = (event) => {
    const s = settingsRef.current
    if (!s.scrollable || !scroller || event.defaultPrevented || event.ctrlKey) return
    const max = scroller.scrollHeight - scroller.clientHeight
    if (max <= 0) return
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroller.clientHeight : 1
    const delta = clamp(event.deltaY * unit, -240, 240)
    const from = scrolling ? scrollTarget : scroller.scrollTop
    const to = clamp(from + delta, 0, max)
    if (Math.abs(to - from) < 0.5) return
    event.preventDefault()
    scrollTarget = to
    if (s.reduced) {
      scroller.scrollTop = to
      return
    }
    scrolling = true
    start()
  }
  const onVisibility = () => {
    lastTick = 0
    start()
  }
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = !entry || entry.isIntersecting
      if (visible) start()
      else stop()
    },
    { rootMargin: '120px' },
  )

  const onPointerDownGuarded = (event) => {
    // Portfolio adaptation: taps on the screen's own controls stay with them.
    if (event.target instanceof Element && event.target.closest('[data-device-tap]')) return
    onPointerDown(event)
  }
  root.addEventListener('pointerdown', onPointerDownGuarded)
  root.addEventListener('pointermove', onPointerMove)
  root.addEventListener('pointerup', onPointerUp)
  root.addEventListener('pointercancel', onPointerCancel)
  root.addEventListener('lostpointercapture', onLostCapture)
  root.addEventListener('pointerleave', onPointerLeave)
  scroller?.addEventListener('wheel', onWheel, { passive: false })
  win.addEventListener('blur', onBlur)
  doc.addEventListener('visibilitychange', onVisibility)
  io.observe(root)
  checkPage(performance.now())
  updateRamp()
  const initial = effectivePose(restPose(init))
  shadeMetal(initial.x, initial.y, initial.z, true)

  return {
    sync: () => {
      lastPageCheck = -Infinity
      lastTick = 0
      if (updateRamp()) shadeMetal(lastAngles[0], lastAngles[1], lastAngles[2], true)
      start()
    },
    destroy: () => {
      destroyed = true
      stop()
      io.disconnect()
      root.removeEventListener('pointerdown', onPointerDownGuarded)
      root.removeEventListener('pointermove', onPointerMove)
      root.removeEventListener('pointerup', onPointerUp)
      root.removeEventListener('pointercancel', onPointerCancel)
      root.removeEventListener('lostpointercapture', onLostCapture)
      root.removeEventListener('pointerleave', onPointerLeave)
      scroller?.removeEventListener('wheel', onWheel)
      win.removeEventListener('blur', onBlur)
      doc.removeEventListener('visibilitychange', onVisibility)
    },
  }
}

const Device = forwardRef(function Device(
  {
    image = '/demo-media/architecture-balconies.webp',
    alt = 'Device screen',
    children,
    finish = 'black',
    frameColor,
    screenColor = '#000000',
    shadowColor = '#0b0c16',
    orientation = 'portrait',
    width,
    scale = 0.5,
    rotateX = 0,
    rotateY = 0,
    rotateZ = 0,
    tilt,
    float = 1,
    lift,
    drag = true,
    reflection = 1,
    shadow = 1,
    bezel = 1,
    island = true,
    isScrollable = false,
    interactive = true,
    intro = true,
    paused = false,
    className,
    style,
    enableParallax = true,
    parallaxStrength,
    enableRotate = true,
    rotateStrength,
    autoAnimate = false,
  },
  ref,
) {
  const rootRef = useRef(null)
  const scrollerRef = useRef(null)
  const engineRef = useRef(null)
  const reduced = useSyncExternalStore(...reducedMotionStore)
  const landscape = orientation === 'landscape'
  const tones = FINISHES[finish] ?? FINISHES.black
  const metal = frameColor?.trim() ? frameColor.trim() : tones[0]
  const settings = {
    restX: clamp(num(rotateX, 0), -60, 60),
    restY: clamp(num(rotateY, 0), -60, 60),
    restZ: clamp(num(rotateZ, 0), -180, 180),
    landscape,
    tilt: enableRotate ? clamp(num(tilt ?? rotateStrength, 10), 0, 30) : 0,
    follow: !autoAnimate,
    float: autoAnimate ? Math.max(clamp(num(float, 1), 0, 3), 1.6) : clamp(num(float, 1), 0, 3),
    lift: enableParallax ? clamp(num(lift ?? (parallaxStrength === undefined ? undefined : parallaxStrength / 15), 1), 0, 3) : 0,
    shadow: clamp(num(shadow, 1), 0, 2),
    reflection: clamp(num(reflection, 1), 0, 2),
    metal,
    shine: frameColor?.trim() ? '' : tones[1],
    drag: drag && enableRotate,
    interactive,
    scrollable: isScrollable,
    intro,
    paused,
    reduced,
  }
  const settingsRef = useRef(settings)
  const [mv] = useState(() => {
    const values = {
      body: motionValue(''),
      presence: motionValue(1),
      soft: motionValue(''),
      softOpacity: motionValue(0),
      tight: motionValue(''),
      tightOpacity: motionValue(0),
      glare: motionValue(''),
      glareOpacity: motionValue(0.5),
      content: motionValue(''),
      wake: motionValue(0),
    }
    applyPose(values, restPose(settings), settings, false)
    return values
  })

  useEffect(() => {
    settingsRef.current = settings
    engineRef.current?.sync()
  })

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const engine = createDeviceEngine(root, scrollerRef.current, mv, settingsRef)
    engineRef.current = engine
    return () => {
      engine.destroy()
      engineRef.current = null
    }
  }, [mv])

  useImperativeHandle(ref, () => rootRef.current, [])

  const size =
    typeof width === 'number' && Number.isFinite(width)
      ? `${Math.max(width, 1)}px`
      : typeof width === 'string' && width.trim()
        ? width.trim()
        : `${fmt(35.6 * clamp(num(scale, 0.5), 0.05, 4))}rem`
  const bezelWidth = 1.7 * clamp(num(bezel, 1), 0, 4)
  const screenW = 100 - 2 * (2.2 + bezelWidth)
  const screenH = BODY_H - 2 * (2.2 + bezelWidth)
  const rootStyle = {
    width: landscape ? `calc(${size} * ${fmt(2.092)})` : size,
    aspectRatio: landscape ? `${fmt(2.092)} / 1` : `1 / ${fmt(2.092)}`,
    touchAction: interactive && drag && enableRotate ? 'pan-y' : undefined,
    '--device-metal': metal,
    '--device-screen': screenColor,
    '--device-shadow': shadowColor,
    ...style,
  }
  const contentBox = landscape
    ? {
        left: '50%',
        top: '50%',
        width: `${fmt(screenH)}cqmin`,
        height: `${fmt(screenW)}cqmin`,
        marginLeft: `${fmt(-screenH / 2)}cqmin`,
        marginTop: `${fmt(-screenW / 2)}cqmin`,
      }
    : { inset: 0 }

  return (
    <div
      ref={rootRef}
      className={cn(
        'group/device relative inline-block shrink-0 align-middle select-none [container-type:size] [-webkit-tap-highlight-color:transparent]',
        className,
      )}
      style={rootStyle}
    >
      <motion.div
        aria-hidden
        className={cn(SHADOW_CLASS, 'blur-[6.5cqmin] group-data-[device-page=light]/device:blur-[9cqmin]')}
        style={{ transform: mv.soft, opacity: mv.softOpacity }}
      />
      <motion.div
        aria-hidden
        className={cn(SHADOW_CLASS, 'blur-[1.6cqmin] group-data-[device-page=light]/device:blur-[2.2cqmin]')}
        style={{ transform: mv.tight, opacity: mv.tightOpacity }}
      />
      <motion.div className="absolute inset-0 [perspective:520cqmin]" style={{ opacity: mv.presence }}>
        <motion.div
          className="absolute left-1/2 top-1/2 -ml-[50cqmin] -mt-[104.6cqmin] h-[209.2cqmin] w-[100cqmin] [transform-style:preserve-3d] will-change-transform"
          style={{ transform: mv.body }}
        >
          <div
            aria-hidden
            className="absolute inset-0 rounded-[17.9cqmin] [backface-visibility:hidden] [transform:translateZ(-5.75cqmin)_rotateY(180deg)]"
            style={{
              backgroundImage:
                'linear-gradient(155deg, color-mix(in oklch, var(--device-metal) 70%, white), var(--device-metal) 45%, color-mix(in oklch, var(--device-metal) 60%, black))',
            }}
          />
          {FACETS.map((facet, i) => (
            <div
              key={facet.key}
              aria-hidden
              data-device-facet={i}
              className={cn(
                'absolute left-0 top-0 bg-[var(--device-metal)] [backface-visibility:hidden]',
                facet.kind === 'band' &&
                  "after:pointer-events-none after:absolute after:inset-0 after:content-[''] after:[background-image:var(--device-b,none)] after:[-webkit-mask-image:linear-gradient(90deg,transparent,#000)] after:[mask-image:linear-gradient(90deg,transparent,#000)]",
                facet.kind === 'key' && 'rounded-[1.2cqmin]',
                facet.kind === 'control' && 'rounded-[1.8cqmin]',
              )}
              style={facet.style}
            />
          ))}
          {FRONT_KEYS.map((key, i) => (
            <div
              key={key.key}
              aria-hidden
              data-device-front={i}
              className="absolute bg-[var(--device-metal)] [backface-visibility:hidden]"
              style={key.style}
            />
          ))}
          <div className="absolute inset-0 rounded-[17.9cqmin] [backface-visibility:hidden] [transform:translateZ(5.75cqmin)]">
            <div aria-hidden className="absolute inset-0 will-change-transform">
              {RINGS.map((ring, i) => (
                <div key={ring.alpha} data-device-ring={i} className="absolute bg-[var(--device-metal)] bg-no-repeat" style={ring.style} />
              ))}
            </div>
            <div
              className="absolute inset-[2.2cqmin] overflow-hidden rounded-[15.7cqmin] bg-black [isolation:isolate]"
              style={{ boxShadow: '0 0 0 max(0.3cqmin, 1px) rgb(0 0 0 / 0.55), inset 0 0 0 max(0.14cqmin, 0.5px) rgb(255 255 255 / 0.22)' }}
            >
              <div
                className="absolute overflow-hidden bg-[var(--device-screen)]"
                style={{ inset: `${fmt(bezelWidth)}cqmin`, borderRadius: `${fmt(Math.max(15.7 - bezelWidth, 2))}cqmin` }}
              >
                <motion.div
                  ref={scrollerRef}
                  className={cn('absolute', isScrollable && 'overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden')}
                  style={{ ...contentBox, transform: mv.content }}
                >
                  {children || (
                    <picture className={cn('block h-full w-full', isScrollable && 'h-auto min-h-full')}>
                      {image ? (
                        <img
                          src={image}
                          alt={alt}
                          draggable={false}
                          className={cn('block h-full w-full object-cover [-webkit-user-drag:none]', isScrollable && 'h-auto min-h-full')}
                          style={{ objectPosition: landscape ? 'center' : 'top' }}
                        />
                      ) : null}
                    </picture>
                  )}
                </motion.div>
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[inherit]"
                  style={{ boxShadow: 'inset 0 0 max(0.9cqmin, 2px) rgb(0 0 0 / 0.5), inset 0 0 max(0.25cqmin, 0.75px) rgb(0 0 0 / 0.55)' }}
                />
                <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: mv.wake }} />
              </div>
              {island && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 -ml-[16cqmin] h-[9cqmin] w-[32cqmin] rounded-full bg-black"
                  style={{ top: `${fmt(bezelWidth + 2.8)}cqmin` }}
                >
                  <span
                    className="absolute right-[2.9cqmin] top-1/2 -mt-[1.6cqmin] size-[3.2cqmin] rounded-full"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 34% 30%, rgb(255 255 255 / 0.85) 0, rgb(255 255 255 / 0) 10%), radial-gradient(circle at 50% 50%, #2a3a86 0%, #121c4f 30%, #070a20 56%, #010103 80%)',
                    }}
                  />
                </div>
              )}
              <motion.div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 -ml-[170cqmin] -mt-[170cqmin] size-[340cqmin] will-change-transform"
                style={{
                  transform: mv.glare,
                  opacity: mv.glareOpacity,
                  backgroundImage:
                    'linear-gradient(125deg, rgb(255 255 255 / 0) 40.5%, rgb(255 255 255 / 0.02) 42.5%, rgb(255 255 255 / 0.055) 45%, rgb(255 255 255 / 0.095) 47.5%, rgb(255 255 255 / 0.12) 49.7%, rgb(255 255 255 / 0.095) 51.9%, rgb(255 255 255 / 0.055) 54.4%, rgb(255 255 255 / 0.02) 56.9%, rgb(255 255 255 / 0) 58.9%)',
                }}
              />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
})

Device.displayName = 'Device'

export default Device
