import { useEffect, useState } from 'react'

const luminance = (color, ctx) => {
  if (!ctx) return -1
  ctx.fillStyle = '#010203'
  ctx.fillStyle = color
  if (String(ctx.fillStyle) === '#010203' && color.trim().toLowerCase() !== '#010203') return -1
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillRect(0, 0, 1, 1)
  const data = ctx.getImageData(0, 0, 1, 1).data
  if (data[3] / 255 < 0.5) return -1
  const lin = (c) => {
    const v = c / 255
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * lin(data[0]) + 0.7152 * lin(data[1]) + 0.0722 * lin(data[2])
}

const detectDark = (el, ctx) => {
  let node = el.parentElement
  let win = el.ownerDocument.defaultView
  for (let depth = 0; depth < 4 && win; depth += 1) {
    while (node) {
      const lum = luminance(win.getComputedStyle(node).backgroundColor, ctx)
      if (lum >= 0) return lum < 0.35
      node = node.parentElement
    }
    let frame = null
    try {
      frame = win.frameElement
    } catch {
      frame = null
    }
    if (!frame) break
    node = frame.parentElement
    win = frame.ownerDocument.defaultView
  }
  const doc = el.ownerDocument
  const root = doc.documentElement
  const view = doc.defaultView ?? window
  if (root.classList.contains('dark')) return true
  if (root.classList.contains('light')) return false
  const scheme = view.getComputedStyle(root).colorScheme
  if (scheme === 'dark' || scheme === 'light') return scheme === 'dark'
  return view.matchMedia('(prefers-color-scheme: dark)').matches
}

export function useAutoTheme(ref, theme) {
  const [dark, setDark] = useState(theme === 'dark')
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const doc = el.ownerDocument
    const win = doc.defaultView ?? window
    if (theme !== 'auto') {
      setDark(theme === 'dark')
      return
    }
    const ctx = doc.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const check = () => setDark(detectDark(el, ctx))
    const frames = []
    const timers = []
    const schedule = () => {
      frames.push(win.requestAnimationFrame(check))
      timers.push(win.setTimeout(check, 380))
    }
    schedule()
    timers.push(win.setTimeout(check, 1200))
    const observer = new MutationObserver(schedule)
    const watch = (d) => {
      const opts = { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] }
      observer.observe(d.documentElement, opts)
      if (d.body) observer.observe(d.body, opts)
    }
    watch(doc)
    let frame = null
    try {
      frame = win.frameElement
    } catch {
      frame = null
    }
    if (frame) watch(frame.ownerDocument)
    return () => {
      observer.disconnect()
      frames.forEach((id) => win.cancelAnimationFrame(id))
      timers.forEach((id) => win.clearTimeout(id))
    }
  }, [ref, theme])
  return dark
}

const subscribeReduced = (cb) => {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const getReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const reducedMotionStore = [subscribeReduced, getReduced, () => false]
