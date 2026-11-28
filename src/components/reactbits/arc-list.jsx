"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'
import { reducedMotionStore } from './use-auto-theme'

const DEFAULT_ITEMS = [
  { title: 'Sunlit Stair', subtitle: 'Lena Ortiz', image: '/demo-media/architecture-stair.webp', alt: 'Cream stair rising along a sunlit courtyard wall under a slice of blue sky' },
  { title: 'Reflecting Pool', subtitle: 'Iona Vale', image: '/demo-media/architecture-pool.webp', alt: 'Figure in black crossing a shallow pool before a tall cream wall' },
  { title: 'Courtyard', subtitle: 'Theo Marsh', image: '/demo-media/architecture-courtyard.webp', alt: 'Two round pines beside a white stone wall in soft, hazy light' },
  { title: 'Monolith', subtitle: 'Mira Sol', image: '/demo-media/architecture-monolith.webp', alt: 'Stepped board-formed concrete towers against a pale teal sky' },
  { title: 'Ribbons', subtitle: 'Kenji Ara', image: '/demo-media/architecture-ribbons.webp', alt: 'White facade ribbons flowing in parallel waves' },
  { title: 'Whitewash', subtitle: 'June Atlas', image: '/demo-media/architecture-whitewash.webp', alt: 'Whitewashed plaster block against a soft cloudy sky' },
  { title: 'Twist', subtitle: 'Ada Brenner', image: '/demo-media/architecture-twist.webp', alt: 'White balconies twisting in an S-curve down a tiled facade against pale sky' },
  { title: 'Wave', subtitle: 'Sami Okoro', image: '/demo-media/architecture-wave.webp', alt: 'Navy and white striped towers curving together around a patch of blue sky' },
  { title: 'Drum', subtitle: 'Nora Quist', image: '/demo-media/architecture-drum.webp', alt: 'Rounded white concrete drum against a bright blue sky' },
  { title: 'Spires', subtitle: 'Felix Ward', image: '/demo-media/architecture-spires.webp', alt: 'Tapering white spires rising against a clear blue sky' },
]

const MAX_ARC = (26 * Math.PI) / 180
const TAU = 2 * Math.PI

const layoutStyle = { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }
const frameStyle = {
  position: 'relative',
  flex: 'none',
  overflow: 'hidden',
  isolation: 'isolate',
  backgroundColor: 'rgba(127, 127, 127, 0.12)',
  boxShadow: '0 18px 40px -26px rgba(0, 0, 0, 0.4)',
  transform: 'translateZ(0)',
}
const layerStyle = { position: 'absolute', inset: 0, overflow: 'hidden', visibility: 'hidden' }
const plateStyle = { position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: 'center' }
const shadeStyle = { position: 'absolute', inset: 0, backgroundColor: '#000', opacity: 0, pointerEvents: 'none' }
const wheelStyle = { position: 'relative', minWidth: 0, minHeight: 0, outline: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTapHighlightColor: 'transparent' }
const itemStyle = {
  position: 'absolute',
  left: 0,
  top: 0,
  whiteSpace: 'nowrap',
  lineHeight: 1.15,
  letterSpacing: '-0.02em',
  transformOrigin: '0 0',
  visibility: 'hidden',
  cursor: 'pointer',
  willChange: 'transform, opacity',
}
const titleStyle = { position: 'relative', display: 'inline-block' }
const fillStyle = { position: 'absolute', left: 0, top: 0, opacity: 0, pointerEvents: 'none' }
const subStyle = {
  position: 'absolute',
  left: 0,
  top: '100%',
  marginTop: '0.32em',
  fontSize: '0.44em',
  fontWeight: 500,
  letterSpacing: '0.01em',
  opacity: 0,
  whiteSpace: 'nowrap',
  pointerEvents: 'none',
}
const indicatorStyle = { position: 'absolute', left: 0, top: 0, width: '0.6em', height: '0.6em', opacity: 0.8, pointerEvents: 'none' }
const srOnly = { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const finite = (value, fallback) => (Number.isFinite(value) ? value : fallback)
const smooth = (value) => {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

function createArcEngine(root, settingsRef, countRef, callbacks, startIndex) {
  const doc = root.ownerDocument
  const win = doc.defaultView ?? window
  const count = () => Math.max(countRef.current, 1)
  const wrap = (i) => ((i % count()) + count()) % count()
  const seconds = () => win.performance.now() / 1000

  let layoutEl = null
  let frameEl = null
  let wheelEl = null
  let indicatorEl = null
  let items = []
  let layers = []

  const collect = () => {
    layoutEl = root.querySelector('[data-arc-layout]')
    frameEl = root.querySelector('[data-arc-frame]')
    wheelEl = root.querySelector('[data-arc-wheel]')
    indicatorEl = root.querySelector('[data-arc-indicator]')
    const prevItems = items
    items = Array.from(root.querySelectorAll('[data-arc-item]')).map((el, i) => {
      const prev = prevItems[i]?.el === el ? prevItems[i] : null
      return {
        el,
        title: el.querySelector('[data-arc-title]'),
        fill: el.querySelector('[data-arc-fill]'),
        sub: el.querySelector('[data-arc-sub]'),
        hover: prev ? prev.hover : 0,
        lit: prev ? prev.lit : 1,
        shown: !!prev && prev.shown,
        width: prev ? prev.width : 0,
        height: prev ? prev.height : 0,
      }
    })
    const prevLayers = layers
    layers = Array.from(root.querySelectorAll('[data-arc-layer]')).map((el, i) => ({
      el,
      plate: el.querySelector('[data-arc-plate]'),
      shade: el.querySelector('[data-arc-shade]'),
      shown: prevLayers[i]?.el === el && prevLayers[i].shown,
    }))
  }
  collect()

  const bound = (i) => (settingsRef.current.loop ? i : clamp(i, 0, count() - 1))
  let position = bound(Math.round(finite(startIndex, 0)))
  let target = position
  let velocity = 0
  let autoTime = 0
  let raf = 0
  let lastFrame = 0
  let visible = true
  let pointerInside = false
  let hoverIndex = -1
  let activeIndex = wrap(Math.round(target))
  let wheelTimer = 0
  let destroyed = false
  let drag = null
  let geo = {
    horizontal: false,
    dir: 1,
    anchorX: 0,
    anchorY: 0,
    spacing: 76,
    step: 0,
    radius: Infinity,
    fontSize: 30,
    wheelX: 0,
    wheelY: 0,
    half: 1,
    rootWidth: 1,
    rootHeight: 1,
    frame: null,
    frameSize: 1,
    centers: [0, 1],
    total: 1,
  }

  const autoplaying = () => {
    const s = settingsRef.current
    return s.autoplay && !s.reduced && count() > 1 && visible && !doc.hidden
  }
  const interval = () => clamp(finite(settingsRef.current.interval, 3.5), 0.5, 60)
  const segment = (i) => {
    const n = count()
    if (n < 2) return 4 * geo.fontSize
    const k = clamp(i, 0, n - 2)
    return Math.max(geo.centers[k + 1] - geo.centers[k], 1)
  }
  const indexToOffset = (i) => {
    const n = count()
    if (!geo.horizontal) return i * geo.spacing
    if (settingsRef.current.loop) {
      const lap = Math.floor(i / n)
      const rem = i - lap * n
      const k = Math.min(Math.floor(rem), n - 1)
      const c = geo.centers[k]
      return lap * geo.total + c + (geo.centers[k + 1] - c) * (rem - k)
    }
    if (i <= 0) return i * segment(0)
    if (i >= n - 1) return geo.centers[n - 1] + (i - (n - 1)) * segment(n - 2)
    const k = Math.floor(i)
    return geo.centers[k] + (geo.centers[k + 1] - geo.centers[k]) * (i - k)
  }
  const offsetToIndex = (offset) => {
    const n = count()
    if (!geo.horizontal) return offset / geo.spacing
    if (settingsRef.current.loop) {
      const lap = Math.floor(offset / geo.total)
      const rem = offset - lap * geo.total
      let k = 0
      while (k < n - 1 && geo.centers[k + 1] <= rem) k++
      return lap * n + k + (rem - geo.centers[k]) / Math.max(geo.centers[k + 1] - geo.centers[k], 1e-6)
    }
    if (offset <= 0) return offset / segment(0)
    if (offset >= geo.centers[n - 1]) return n - 1 + (offset - geo.centers[n - 1]) / segment(n - 2)
    let k = 0
    while (k < n - 2 && geo.centers[k + 1] <= offset) k++
    return k + (offset - geo.centers[k]) / Math.max(geo.centers[k + 1] - geo.centers[k], 1e-6)
  }

  const measure = () => {
    const s = settingsRef.current
    const width = Math.max(1, root.clientWidth)
    const height = Math.max(1, root.clientHeight)
    const hasImage = s.imageSide !== 'none' && !!frameEl
    const narrow = width < 640
    const horizontal = s.orientation === 'horizontal' || (s.orientation === 'auto' && narrow)
    const pad = clamp(0.06 * Math.min(width, height), 16, 56)
    const scale = clamp(Math.min(width / 960, height / 560), 0.62, 1.25)
    const textScale = horizontal ? clamp(Math.min(width / 440, height / 520), 0.66, 1.15) : scale * (narrow ? 0.85 : 1)
    const fontSize = clamp(finite(s.fontSize, 30), 8, 160) * textScale
    const spacing = clamp(finite(s.spacing, 76), 12, 400) * textScale
    const gap = clamp(finite(s.gap, 64), 0, 400) * scale * (horizontal || narrow ? 0.5 : 1)
    const bandHeight = 2.6 * fontSize
    if (layoutEl) {
      layoutEl.style.flexDirection = horizontal || narrow ? 'column' : s.imageSide === 'right' ? 'row-reverse' : 'row'
      layoutEl.style.padding = `${pad}px`
      layoutEl.style.gap = `${gap}px`
    }
    let frameSize = 1
    if (frameEl && hasImage) {
      const aspect = clamp(finite(s.imageAspect, 0.78), 0.3, 3)
      const maxW = clamp(finite(s.imageWidth, 340), 60, 1600) * scale
      let w
      let h
      if (horizontal) {
        h = Math.min(height - 2 * pad - gap - bandHeight, (width - 2 * pad) / aspect, maxW / aspect)
        w = h * aspect
      } else if (narrow) {
        h = Math.min(0.46 * height, (width - 2 * pad) / aspect)
        w = h * aspect
      } else {
        w = Math.min(maxW, (width - 2 * pad) * 0.46)
        h = w / aspect
        if (h > height - 2 * pad) {
          h = height - 2 * pad
          w = h * aspect
        }
      }
      w = Math.max(w, 1)
      h = Math.max(h, 1)
      frameSize = Math.min(w, h)
      frameEl.style.width = `${w.toFixed(1)}px`
      frameEl.style.height = `${h.toFixed(1)}px`
      frameEl.style.borderRadius = `${clamp(finite(s.imageRadius, 14), 0, 400)}px`
    }
    if (!wheelEl) return
    wheelEl.style.fontSize = `${fontSize.toFixed(2)}px`
    let widest = 0
    items.forEach((item) => {
      item.width = item.el.offsetWidth
      item.height = item.el.offsetHeight
      widest = Math.max(widest, item.width)
    })
    if (horizontal) {
      wheelEl.style.flex = 'none'
      wheelEl.style.alignSelf = 'stretch'
      wheelEl.style.height = `${bandHeight.toFixed(1)}px`
    } else if (narrow && hasImage) {
      wheelEl.style.flex = '1 1 0'
      wheelEl.style.alignSelf = 'stretch'
      wheelEl.style.height = 'auto'
    } else {
      const arc = clamp(finite(s.curve, 0.5), 0, 1) * MAX_ARC * 1.1
      const sag = arc > 1e-4 ? (spacing / (arc / 1.1)) * (1 - Math.cos(arc)) : 0
      const need = 1.25 * fontSize + widest * Math.cos(arc) - sag
      wheelEl.style.flex = hasImage ? `0 1 ${Math.max(need, 3 * fontSize).toFixed(1)}px` : '1 1 0'
      wheelEl.style.alignSelf = 'stretch'
      wheelEl.style.height = 'auto'
    }
    wheelEl.style.touchAction = s.draggable && !horizontal ? 'none' : 'pan-y'
    const rootRect = root.getBoundingClientRect()
    const wheelRect = wheelEl.getBoundingClientRect()
    const sx = rootRect.width > 0 ? width / rootRect.width : 1
    const sy = rootRect.height > 0 ? height / rootRect.height : 1
    const wheelX = (wheelRect.left - rootRect.left) * sx
    const wheelY = (wheelRect.top - rootRect.top) * sy
    const wheelW = wheelEl.clientWidth
    const wheelH = wheelEl.clientHeight
    let frameBox = null
    if (frameEl && hasImage) {
      const fr = frameEl.getBoundingClientRect()
      frameBox = {
        left: (fr.left - rootRect.left) * sx,
        top: (fr.top - rootRect.top) * sy,
        right: (fr.right - rootRect.left) * sx,
        bottom: (fr.bottom - rootRect.top) * sy,
      }
    }
    const dir = horizontal || !hasImage || narrow || s.imageSide !== 'right' ? 1 : -1
    const curve = clamp(finite(s.curve, 0.5), 0, 1)
    const n = count()
    const centers = [0]
    const between = 0.45 * spacing
    for (let i = 1; i <= n; i++) {
      const a = items[i - 1]?.width ?? 4 * fontSize
      const b = items[i % n]?.width ?? 4 * fontSize
      centers.push(centers[i - 1] + (a + b) / 2 + between)
    }
    let anchorX = wheelW / 2
    let anchorY = 0.75 * fontSize
    let stepAngle = 0
    let radius = Infinity
    const half = Math.max(wheelW / 2, 1)
    if (horizontal) {
      const bow = 0.8 * curve
      radius = bow > 1e-4 ? half / bow : Infinity
    } else {
      const inset = narrow && frameBox ? Math.max(0.9 * fontSize, frameBox.left - wheelX + 0.72 * fontSize) : hasImage ? 1.25 * fontSize : Math.max(1.25 * fontSize, (wheelW - widest) / 2 + 0.6 * fontSize)
      anchorX = dir > 0 ? inset : wheelW - inset
      anchorY = wheelH / 2
      stepAngle = curve * MAX_ARC
      radius = stepAngle > 1e-4 ? spacing / stepAngle : Infinity
    }
    geo = {
      horizontal,
      dir,
      anchorX,
      anchorY,
      spacing,
      step: stepAngle,
      radius,
      fontSize,
      wheelX,
      wheelY,
      half,
      rootWidth: width,
      rootHeight: height,
      frame: frameBox,
      frameSize,
      centers,
      total: centers[n],
    }
    items.forEach((item) => {
      if (!item.sub) return
      if (horizontal) {
        item.sub.style.left = '50%'
        item.sub.style.right = 'auto'
        item.sub.style.transform = 'translateX(-50%)'
      } else {
        item.sub.style.left = dir > 0 ? '0' : 'auto'
        item.sub.style.right = dir > 0 ? 'auto' : '0'
        item.sub.style.transform = 'none'
      }
    })
    if (indicatorEl) indicatorEl.style.display = horizontal ? 'none' : 'block'
  }

  const edgeFade = (x, y, angle, scale, item) => {
    const w = item.width
    const h = item.height
    const left = geo.horizontal ? -w / 2 : geo.dir > 0 ? 0 : -w
    const right = left + w
    const cos = Math.cos(angle) * scale
    const sin = Math.sin(angle) * scale
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (let i = 0; i < 4; i++) {
      const cx = i & 1 ? right : left
      const cy = i & 2 ? h / 2 : -h / 2
      const px = geo.wheelX + x + cx * cos - cy * sin
      const py = geo.wheelY + y + cx * sin + cy * cos
      if (px < minX) minX = px
      if (px > maxX) maxX = px
      if (py < minY) minY = py
      if (py > maxY) maxY = py
    }
    const band = 1.6 * geo.fontSize
    let fade = smooth((Math.min(minY, geo.rootHeight - maxY) - 2) / band)
    if (!geo.horizontal) fade *= smooth((Math.min(minX, geo.rootWidth - maxX) - 2) / band)
    if (geo.frame) {
      const clearance = Math.max(geo.frame.left - maxX, minX - geo.frame.right, geo.frame.top - maxY, minY - geo.frame.bottom)
      fade *= geo.horizontal ? smooth((clearance + 4) / (0.5 * geo.fontSize)) : smooth((clearance - 0.35 * geo.fontSize) / band)
    }
    return fade
  }

  const render = (dt) => {
    const s = settingsRef.current
    const n = count()
    let animating = false
    const visibleCount = clamp(Math.round(finite(s.visible, 3)), 1, 12)
    const reach = visibleCount + 1
    const falloff = 0.6 + 1.8 * clamp(finite(s.fade, 0.35), 0, 1)
    const shrink = clamp(finite(s.shrink, 0.1), 0, 1)
    const blur = clamp(finite(s.blur, 0), 0, 24)
    const auto = autoplaying()
    const progress = clamp(autoTime / interval(), 0, 1)
    const current = wrap(Math.round(target))
    const ease = 1 - Math.exp(-dt / 0.22)
    const baseOffset = geo.horizontal ? indexToOffset(position) : 0

    items.forEach((item, i) => {
      if (i >= n) return
      let rel = i - position
      if (s.loop) rel -= n * Math.round(rel / n)
      const dist = Math.abs(rel)
      const el = item.el
      if (i === current) {
        if (auto) item.lit = progress
        else {
          item.lit += (1 - item.lit) * (s.reduced ? 1 : ease)
          if (1 - item.lit > 0.002) animating = true
          else item.lit = 1
        }
      }
      let x
      let y
      let angle
      let band = 1
      if (geo.horizontal) {
        let off = geo.centers[i] - baseOffset
        if (s.loop) off -= geo.total * Math.round(off / geo.total)
        band = Math.max(0, 1 - Math.abs(off) / (2 * geo.half))
        angle = geo.radius === Infinity ? 0 : off / geo.radius
        x = geo.anchorX + (geo.radius === Infinity ? off : geo.radius * Math.sin(angle))
        y = geo.anchorY + (geo.radius === Infinity ? 0 : geo.radius * (1 - Math.cos(angle)))
      } else {
        const a = rel * geo.step
        angle = geo.dir * a
        x = geo.anchorX
        y = geo.anchorY + rel * geo.spacing
        if (geo.radius !== Infinity) {
          x = geo.anchorX - geo.dir * geo.radius * (1 - Math.cos(a))
          y = geo.anchorY + geo.radius * Math.sin(a)
        }
      }
      const far = Math.min(dist / visibleCount, 1)
      const scale = 1 - 0.4 * shrink * far
      let opacity = Math.pow(Math.max(0, 1 - dist / reach), falloff)
      if (geo.horizontal) opacity *= Math.pow(band, falloff)
      if (opacity > 0.001) opacity *= edgeFade(x, y, angle, scale, item)
      if (opacity <= 0.002 || dist > reach + 0.5) {
        if (item.shown) {
          el.style.visibility = 'hidden'
          item.shown = false
        }
        if (i !== current) item.lit = 1
        return
      }
      if (!item.shown) {
        el.style.visibility = 'visible'
        item.shown = true
      }
      const origin = geo.horizontal ? 'translate(-50%, -50%)' : geo.dir > 0 ? 'translate(0, -50%)' : 'translate(-100%, -50%)'
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${angle.toFixed(5)}rad) scale(${scale.toFixed(4)}) ${origin}`
      const hoverBoost = dist > 0.5 ? item.hover : 0
      el.style.opacity = Math.min(1, opacity * (1 + hoverBoost)).toFixed(3)
      if (geo.horizontal) {
        const w = Math.max(item.width, 1)
        const k = Math.max(Math.cos(angle) * scale, 0.2)
        const soft = clamp(0.4 * geo.half, 1.5 * geo.fontSize, 5 * geo.fontSize)
        const lo = 2 - geo.wheelX
        const hi = geo.rootWidth - geo.wheelX - 2
        const pct = (px) => ((((px - x) / k + w / 2) / w) * 100).toFixed(2)
        const mask = `linear-gradient(90deg, transparent ${pct(lo)}%, #000 ${pct(lo + soft)}%, #000 ${pct(hi - soft)}%, transparent ${pct(hi)}%)`
        item.title?.style.setProperty('mask-image', mask)
        item.title?.style.setProperty('-webkit-mask-image', mask)
      } else if (item.title?.style.getPropertyValue('mask-image')) {
        item.title.style.removeProperty('mask-image')
        item.title.style.removeProperty('-webkit-mask-image')
      }
      if (blur > 0) el.style.filter = far > 0.01 ? `blur(${(blur * far * far).toFixed(2)}px)` : ''
      else if (el.style.filter) el.style.filter = ''
      const focus = smooth(1 - Math.min(dist, 1))
      if (i !== current && focus < 0.02) item.lit = 1
      if (item.fill) {
        item.fill.style.opacity = focus.toFixed(3)
        const edge = 124 * item.lit - 24
        const mask = `linear-gradient(90deg, #000 ${edge.toFixed(2)}%, transparent ${(edge + 24).toFixed(2)}%)`
        item.fill.style.setProperty('mask-image', mask)
        item.fill.style.setProperty('-webkit-mask-image', mask)
      }
      if (item.sub) item.sub.style.opacity = (focus * focus).toFixed(3)
    })

    if (indicatorEl && !geo.horizontal) {
      const ix = geo.anchorX - geo.dir * geo.fontSize * 0.72
      indicatorEl.style.transform = `translate3d(${ix.toFixed(2)}px, ${geo.anchorY.toFixed(2)}px, 0) translate(-50%, -50%)${geo.dir < 0 ? ' scaleX(-1)' : ''}`
    }

    if (frameEl && s.imageSide !== 'none') {
      const imageBlur = clamp(finite(s.imageBlur, 18), 0, 80)
      const zoom = (2.4 * imageBlur) / geo.frameSize
      const pos = s.loop ? position : clamp(position, 0, n - 1)
      const base = Math.floor(pos)
      const t = pos - base
      const from = wrap(base)
      const to = s.loop || base + 1 < n ? wrap(base + 1) : -1
      layers.forEach((layer, i) => {
        const incoming = i === to && i !== from && t > 5e-4
        const plate = layer.plate
        const shade = layer.shade
        if (i !== from && !incoming) {
          if (layer.shown) {
            layer.el.style.visibility = 'hidden'
            if (plate) {
              plate.style.filter = ''
              plate.style.willChange = 'auto'
            }
            layer.shown = false
          }
          return
        }
        if (!layer.shown) {
          layer.el.style.visibility = 'visible'
          if (plate) plate.style.willChange = 'transform, filter'
          layer.shown = true
        }
        const amount = incoming ? 1 - t : t
        layer.el.style.zIndex = incoming ? '2' : '1'
        if (s.transition === 'slide') {
          layer.el.style.opacity = '1'
          layer.el.style.transform = `translate3d(0, ${((incoming ? amount : -amount) * 100).toFixed(3)}%, 0)`
          if (plate) {
            plate.style.filter = ''
            plate.style.transform = `translate3d(0, ${((incoming ? -amount : amount) * 18).toFixed(3)}%, 0) scale(1.06)`
          }
          if (shade) shade.style.opacity = incoming ? '0' : (0.3 * amount).toFixed(3)
        } else if (s.transition === 'fade') {
          layer.el.style.transform = 'none'
          layer.el.style.opacity = incoming ? smooth(t).toFixed(4) : '1'
          if (plate) {
            plate.style.filter = ''
            plate.style.transform = `scale(${(1 + (incoming ? 0.05 : 0.025) * amount).toFixed(4)})`
          }
          if (shade) shade.style.opacity = '0'
        } else {
          layer.el.style.transform = 'none'
          layer.el.style.opacity = incoming ? smooth(t).toFixed(4) : '1'
          if (plate) {
            const b = imageBlur * amount
            plate.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px) saturate(${(1 + 0.25 * amount).toFixed(3)})` : ''
            plate.style.transform = `scale(${(1 + (zoom + (incoming ? 0.06 : 0.02)) * amount).toFixed(4)})`
          }
          if (shade) shade.style.opacity = '0'
        }
      })
    }
    return animating
  }

  const syncActive = () => {
    const i = wrap(Math.round(target))
    if (i !== activeIndex) {
      activeIndex = i
      callbacks.onActive(i)
    }
  }

  function frame(now) {
    raf = 0
    if (destroyed) return
    const dt = lastFrame ? Math.min(0.05, Math.max(0, (now - lastFrame) / 1000)) : 1 / 60
    lastFrame = now
    const s = settingsRef.current
    let animating = false
    if (drag && drag.moved) animating = true
    else {
      if (s.reduced) {
        position = target
        velocity = 0
      } else {
        const omega = TAU / Math.max(clamp(finite(s.smoothing, 0.45), 0.08, 3), 0.02)
        const steps = Math.max(1, Math.ceil(dt / (1 / 240)))
        const h = dt / steps
        for (let i = 0; i < steps; i++) {
          velocity += (omega * omega * (target - position) - 1.84 * omega * velocity) * h
          position += velocity * h
        }
      }
      if (Math.abs(position - target) < 4e-4 && Math.abs(velocity) < 0.002) {
        position = target
        velocity = 0
      } else animating = true
    }
    if (autoplaying()) {
      if (!drag && !(pointerInside && s.pauseOnHover)) autoTime += dt
      if (autoTime >= interval()) {
        autoTime = 0
        const next = Math.round(target) + 1
        target = s.loop || next < count() ? next : 0
      }
      animating = true
    }
    const k = 1 - Math.exp(-dt / 0.12)
    items.forEach((item, i) => {
      const goal = Number(i === hoverIndex)
      item.hover += (goal - item.hover) * k
      if (Math.abs(goal - item.hover) > 0.003) animating = true
      else item.hover = goal
    })
    syncActive()
    if (render(dt)) animating = true
    if (animating && visible && !doc.hidden) raf = win.requestAnimationFrame(frame)
    else lastFrame = 0
  }

  function wake() {
    if (destroyed || raf || !visible) return
    raf = win.requestAnimationFrame(frame)
  }

  const resetAuto = () => {
    autoTime = 0
  }
  const goTo = (i) => {
    const n = count()
    const here = Math.round(target)
    if (settingsRef.current.loop) {
      let delta = wrap(i) - wrap(here)
      delta -= n * Math.round(delta / n)
      target = here + delta
    } else target = clamp(Math.round(i), 0, n - 1)
    resetAuto()
    syncActive()
    wake()
  }
  const step = (delta) => {
    target = bound(Math.round(target) + delta)
    resetAuto()
    syncActive()
    wake()
  }
  const hitIndex = (node) => {
    if (!node || typeof node.closest !== 'function') return -1
    const el = node.closest('[data-arc-item]')
    return el ? items.findIndex((item) => item.el === el) : -1
  }

  const onWheel = (event) => {
    const s = settingsRef.current
    if (!s.wheel || event.ctrlKey || count() < 2) return
    let delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
    if (event.deltaMode === 1) delta *= 16
    else if (event.deltaMode === 2) delta *= root.clientHeight
    delta = clamp(delta, -240, 240)
    if (delta === 0) return
    if (!s.loop && ((delta < 0 && target <= 0.001) || (delta > 0 && target >= count() - 1.001))) return
    event.preventDefault()
    target = bound(target + delta / 100)
    resetAuto()
    syncActive()
    win.clearTimeout(wheelTimer)
    wheelTimer = win.setTimeout(() => {
      target = bound(Math.round(target))
      syncActive()
      wake()
    }, 140)
    wake()
  }

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      start: indexToOffset(position),
      moved: false,
      lastPos: position,
      lastTime: seconds(),
      velocity: 0,
      hit: hitIndex(event.target),
    }
  }

  const rubber = (i) => {
    if (settingsRef.current.loop) return i
    const last = count() - 1
    return i < 0 ? 0.35 * i : i > last ? last + (i - last) * 0.35 : i
  }

  const onPointerMove = (event) => {
    if (event.pointerType === 'mouse' && (!drag || !drag.moved)) {
      const i = hitIndex(event.target)
      if (i !== hoverIndex) {
        hoverIndex = i
        wake()
      }
    }
    if (!drag || event.pointerId !== drag.id) return
    const s = settingsRef.current
    const along = geo.horizontal ? event.clientX - drag.x : event.clientY - drag.y
    if (!drag.moved) {
      const across = geo.horizontal ? event.clientY - drag.y : event.clientX - drag.x
      if (!s.draggable || Math.abs(along) < 6 || Math.abs(along) < Math.abs(across)) {
        if (Math.hypot(along, across) > 12) drag.hit = -1
        return
      }
      drag.moved = true
      drag.start = indexToOffset(position)
      drag.x = event.clientX
      drag.y = event.clientY
      drag.lastPos = position
      drag.lastTime = seconds()
      hoverIndex = -1
      try {
        wheelEl?.setPointerCapture(event.pointerId)
      } catch {}
      if (wheelEl) wheelEl.style.cursor = 'grabbing'
      win.clearTimeout(wheelTimer)
      return
    }
    position = target = rubber(offsetToIndex(drag.start - along))
    velocity = 0
    const now = seconds()
    const elapsed = now - drag.lastTime
    if (elapsed > 0.001) {
      const v = (position - drag.lastPos) / elapsed
      drag.velocity = 0.55 * drag.velocity + 0.45 * v
      drag.lastPos = position
      drag.lastTime = now
    }
    resetAuto()
    syncActive()
    wake()
  }

  const endDrag = (event, cancelled) => {
    if (!drag || event.pointerId !== drag.id) return
    const d = drag
    drag = null
    if (wheelEl) wheelEl.style.cursor = ''
    try {
      if (wheelEl?.hasPointerCapture(event.pointerId)) wheelEl.releasePointerCapture(event.pointerId)
    } catch {}
    if (d.moved) {
      const fling = seconds() - d.lastTime < 0.09 ? clamp(d.velocity, -40, 40) : 0
      const carry = 0.08 + 0.34 * clamp(finite(settingsRef.current.inertia, 0.6), 0, 1)
      target = bound(Math.round(position + fling * carry))
      velocity = fling
      resetAuto()
      syncActive()
      wake()
      return
    }
    if (cancelled || d.hit < 0) return
    if (d.hit === wrap(Math.round(target))) callbacks.onSelect(d.hit)
    else goTo(d.hit)
  }
  const onPointerUp = (event) => endDrag(event, false)
  const onPointerCancel = (event) => endDrag(event, true)
  const onLostCapture = (event) => {
    if (drag && drag.moved && event.pointerId === drag.id) endDrag(event, false)
  }
  const onPointerEnter = (event) => {
    if (event.pointerType === 'mouse') pointerInside = true
  }
  const onPointerLeave = (event) => {
    if (event.pointerType !== 'mouse') return
    pointerInside = false
    if (hoverIndex !== -1) {
      hoverIndex = -1
      wake()
    }
  }
  const onKeyDown = (event) => {
    const n = count()
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') step(1)
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') step(-1)
    else if (event.key === 'Home') goTo(0)
    else if (event.key === 'End') goTo(n - 1)
    else if (event.key === 'Enter' || event.key === ' ') callbacks.onSelect(wrap(Math.round(target)))
    else return
    event.preventDefault()
  }
  const onFocus = () => {
    if (!wheelEl) return
    let focusVisible = false
    try {
      focusVisible = wheelEl.matches(':focus-visible')
    } catch {}
    wheelEl.style.outline = focusVisible ? '2px solid currentColor' : 'none'
    wheelEl.style.outlineOffset = '4px'
  }
  const onBlur = () => {
    if (wheelEl) wheelEl.style.outline = 'none'
  }
  const onVisibility = () => {
    lastFrame = 0
    if (!doc.hidden) wake()
  }

  let boundWheel = null
  const bindWheel = () => {
    if (boundWheel === wheelEl) return
    if (boundWheel) {
      boundWheel.removeEventListener('pointerdown', onPointerDown)
      boundWheel.removeEventListener('pointerup', onPointerUp)
      boundWheel.removeEventListener('pointercancel', onPointerCancel)
      boundWheel.removeEventListener('lostpointercapture', onLostCapture)
      boundWheel.removeEventListener('keydown', onKeyDown)
      boundWheel.removeEventListener('focus', onFocus)
      boundWheel.removeEventListener('blur', onBlur)
    }
    boundWheel = wheelEl
    if (boundWheel) {
      boundWheel.addEventListener('pointerdown', onPointerDown)
      boundWheel.addEventListener('pointerup', onPointerUp)
      boundWheel.addEventListener('pointercancel', onPointerCancel)
      boundWheel.addEventListener('lostpointercapture', onLostCapture)
      boundWheel.addEventListener('keydown', onKeyDown)
      boundWheel.addEventListener('focus', onFocus)
      boundWheel.addEventListener('blur', onBlur)
    }
  }

  const relayout = () => {
    if (destroyed) return
    measure()
    render(0)
    wake()
  }

  root.addEventListener('wheel', onWheel, { passive: false })
  root.addEventListener('pointermove', onPointerMove)
  root.addEventListener('pointerenter', onPointerEnter)
  root.addEventListener('pointerleave', onPointerLeave)
  doc.addEventListener('visibilitychange', onVisibility)
  bindWheel()
  const ro = new ResizeObserver(relayout)
  ro.observe(root)
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting)
    lastFrame = 0
    if (visible) wake()
  })
  io.observe(root)
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(relayout)
  relayout()

  return {
    sync: () => {
      if (destroyed) return
      collect()
      bindWheel()
      target = bound(target)
      if (!settingsRef.current.loop) position = clamp(position, -0.5, count() - 0.5)
      measure()
      render(0)
      syncActive()
      wake()
    },
    step,
    goTo,
    destroy: () => {
      destroyed = true
      win.cancelAnimationFrame(raf)
      win.clearTimeout(wheelTimer)
      root.removeEventListener('wheel', onWheel)
      root.removeEventListener('pointermove', onPointerMove)
      root.removeEventListener('pointerenter', onPointerEnter)
      root.removeEventListener('pointerleave', onPointerLeave)
      doc.removeEventListener('visibilitychange', onVisibility)
      wheelEl = null
      bindWheel()
      ro.disconnect()
      io.disconnect()
    },
  }
}

const ArcList = forwardRef(function ArcList(
  {
    items = DEFAULT_ITEMS,
    startIndex = 0,
    orientation = 'auto',
    imageSide = 'left',
    curve = 0.5,
    spacing = 76,
    visible = 3,
    fade = 0.35,
    shrink = 0.1,
    blur = 0,
    fontSize = 30,
    fontWeight = 600,
    textColor = '#737373',
    activeColor = '#B19EEF',
    backgroundColor = 'transparent',
    indicator = true,
    subtitles = true,
    autoplay = true,
    interval = 3.5,
    pauseOnHover = true,
    loop = true,
    wheel = true,
    draggable = true,
    smoothing = 0.45,
    inertia = 0.6,
    imageWidth = 340,
    imageAspect = 0.78,
    imageRadius = 14,
    gap = 64,
    transition = 'blur',
    imageBlur = 18,
    onChange,
    onSelect,
    ariaLabel = 'Projects',
    className,
    style,
  },
  ref,
) {
  const rootRef = useRef(null)
  const engineRef = useRef(null)
  const reduced = useSyncExternalStore(...reducedMotionStore)
  const uid = useId()
  const list = Array.isArray(items) ? items : DEFAULT_ITEMS
  const startRef = useRef(startIndex)
  const [active, setActive] = useState(() =>
    list.length ? ((Math.round(finite(startIndex, 0)) % list.length) + list.length) % list.length : 0,
  )
  const settings = {
    orientation,
    imageSide,
    curve,
    spacing,
    visible,
    fade,
    shrink,
    blur,
    fontSize,
    autoplay,
    interval,
    pauseOnHover,
    loop,
    wheel,
    draggable,
    smoothing,
    inertia,
    imageWidth,
    imageAspect,
    imageRadius,
    gap,
    transition,
    imageBlur,
    reduced,
  }
  const settingsRef = useRef(settings)
  const countRef = useRef(list.length)
  const listRef = useRef(list)
  const handlersRef = useRef({ onChange, onSelect })

  useEffect(() => {
    settingsRef.current = settings
    countRef.current = list.length
    listRef.current = list
    handlersRef.current = { onChange, onSelect }
    engineRef.current?.sync()
  })

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const engine = createArcEngine(
      root,
      settingsRef,
      countRef,
      {
        onActive: (i) => {
          setActive(i)
          const item = listRef.current[i]
          if (item) handlersRef.current.onChange?.(i, item)
        },
        onSelect: (i) => {
          const item = listRef.current[i]
          if (!item) return
          handlersRef.current.onSelect?.(i, item)
          if (item.href) (root.ownerDocument.defaultView ?? window).location.assign(item.href)
        },
      },
      startRef.current,
    )
    engineRef.current = engine
    return () => {
      engine.destroy()
      engineRef.current = null
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      next: () => engineRef.current?.step(1),
      previous: () => engineRef.current?.step(-1),
      goTo: (i) => engineRef.current?.goTo(i),
    }),
    [],
  )

  const selected = list.length ? Math.min(active, list.length - 1) : 0

  return (
    <div
      ref={rootRef}
      className={cn('relative isolate h-full min-h-[360px] w-full overflow-hidden', className)}
      style={{ backgroundColor, ...style }}
    >
      <div data-arc-layout="" style={layoutStyle}>
        {imageSide !== 'none' && (
          <div data-arc-frame="" style={frameStyle}>
            {list.map((item, i) => (
              <div key={i} data-arc-layer="" style={layerStyle}>
                <div
                  data-arc-plate=""
                  role={item.image ? 'img' : undefined}
                  aria-label={item.image ? (item.alt ?? item.title) : undefined}
                  style={{ ...plateStyle, backgroundImage: item.image ? `url("${item.image}")` : undefined }}
                />
                <div data-arc-shade="" style={shadeStyle} />
              </div>
            ))}
          </div>
        )}
        <div
          data-arc-wheel=""
          role="listbox"
          tabIndex={0}
          aria-label={ariaLabel}
          aria-activedescendant={list.length ? `${uid}-${selected}` : undefined}
          style={{ ...wheelStyle, fontWeight, color: textColor }}
        >
          {indicator && (
            <svg
              data-arc-indicator=""
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={indicatorStyle}
            >
              <path d="m9 6 6 6-6 6" />
            </svg>
          )}
          {list.map((item, i) => (
            <div key={i} id={`${uid}-${i}`} data-arc-item="" role="option" aria-selected={i === selected} style={itemStyle}>
              <span data-arc-title="" style={titleStyle}>
                <span>{item.title}</span>
                <span data-arc-fill="" aria-hidden="true" style={{ ...fillStyle, color: activeColor }}>
                  {item.title}
                </span>
              </span>
              {subtitles && item.subtitle && (
                <span data-arc-sub="" style={subStyle}>
                  {item.subtitle}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div aria-live="polite" style={srOnly}>
        {list[selected]?.title}
      </div>
    </div>
  )
})

ArcList.displayName = 'ArcList'

export default ArcList
