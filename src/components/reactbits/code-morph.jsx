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

const SANS = 'var(--font-sans, ui-sans-serif), ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
const MORPH_EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'

const DEFAULT_STEPS = [
  {
    label: 'Basic',
    file: 'counter.tsx',
    code: `import { useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}`,
  },
  {
    label: 'Props',
    file: 'counter.tsx',
    code: `import { useState } from "react";

interface CounterProps {
  step?: number;
}

export function Counter({ step = 1 }: CounterProps) {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + step)}>
      Clicked {count} times
    </button>
  );
}`,
  },
  {
    label: 'Animated',
    file: 'counter.tsx',
    code: `import { useState } from "react";
import { motion } from "motion/react";

export function Counter({ step = 1 }: CounterProps) {
  const [count, setCount] = useState(0);

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={() => setCount((value) => value + step)}
    >
      Clicked {count} times
    </motion.button>
  );
}`,
  },
]

const KEYWORDS = {
  tsx: new Set(['import', 'from', 'export', 'default', 'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'new', 'class', 'extends', 'implements', 'interface', 'type', 'enum', 'async', 'await', 'try', 'catch', 'finally', 'throw', 'typeof', 'instanceof', 'in', 'of', 'as', 'satisfies', 'keyof', 'readonly', 'public', 'private', 'protected', 'static', 'yield', 'void', 'delete', 'this', 'super', 'declare']),
  python: new Set(['def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'is', 'import', 'from', 'as', 'with', 'try', 'except', 'finally', 'raise', 'lambda', 'yield', 'pass', 'break', 'continue', 'async', 'await', 'global', 'nonlocal', 'assert', 'del', 'match', 'case']),
  json: new Set(),
  css: new Set(),
  bash: new Set(['if', 'then', 'else', 'elif', 'fi', 'for', 'in', 'do', 'done', 'while', 'until', 'case', 'esac', 'function', 'return', 'export', 'local']),
}
const CONSTANTS = {
  tsx: new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity']),
  python: new Set(['None', 'True', 'False']),
  json: new Set(['true', 'false', 'null']),
  css: new Set(['inherit', 'initial', 'unset', 'none', 'auto', 'transparent', 'currentColor']),
  bash: new Set(['true', 'false']),
}
const PRIMITIVES = new Set(['string', 'number', 'boolean', 'any', 'unknown', 'never', 'object', 'symbol', 'bigint'])
const JSX_OPENERS = new Set(['(', ',', '=', '?', ':', '&&', '||', '??', '=>', '{', '[', 'return', ';', '}', 'default'])

const RE = {
  space: /[ ]+/y,
  lineComment: /\/\/[^\n]*/y,
  blockComment: /\/\*[\s\S]*?(?:\*\/|$)/y,
  hashComment: /#[^\n]*/y,
  dq: /"(?:[^"\\\n]|\\.)*"?/y,
  sq: /'(?:[^'\\\n]|\\.)*'?/y,
  tpl: /`(?:[^`\\]|\\[\s\S])*`?/y,
  pyString: /[rRbBuUfF]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)/y,
  decorator: /@[A-Za-z_][\w.]*/y,
  number: /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?n?)/y,
  ident: /[A-Za-z_$][\w$]*/y,
  jsxText: /[^\s<{}]+/y,
  tagName: /[A-Za-z_$][\w$.:-]*/y,
  attrName: /[A-Za-z_$][\w$-]*/y,
  operator: /=>|\.\.\.|\?\?=?|\?\.|&&=?|\|\|=?|\*\*=?|===|!==|[-+*/%&|^<>=!]=|\+\+|--|<<=?|>>>?=?|[-+*/%=<>!&|^~?:;,.()[\]{}@#]/y,
  atRule: /@[\w-]+/y,
  hexColor: /#[\da-fA-F]{3,8}(?![\w-])/y,
  cssNumber: /-?(?:\d+\.?\d*|\.\d+)(?:%|[a-zA-Z]+)?/y,
  cssIdent: /-{0,2}[A-Za-z_][\w-]*/y,
  shVar: /\$(?:\{[^}\n]*\}|[A-Za-z_]\w*|[0-9@#?$!*-])/y,
  shFlag: /--?[A-Za-z0-9][\w-]*/y,
  shOp: /&&|\|\||[|;&<>()]/y,
  shWord: /[^\s|;&<>()"'$#]+/y,
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const num = (value, fallback) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback)
const matchAt = (re, text, at) => {
  re.lastIndex = at
  const m = re.exec(text)
  return m ? m[0] : ''
}
const toRanges = (set) => {
  if (!set) return []
  const sorted = [...set].sort((a, b) => a - b)
  const ranges = []
  for (const i of sorted) {
    const last = ranges[ranges.length - 1]
    if (last && i === last[1] + 1) last[1] = i
    else ranges.push([i, i])
  }
  return ranges
}

const normalize = (code) => {
  const lines = code.replace(/\r\n?/g, '\n').replace(/\t/g, '  ').split('\n')
  while (lines.length && !lines[0].trim()) lines.shift()
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop()
  const indents = lines.filter((l) => l.trim()).map((l) => (l.match(/^ */) ?? [''])[0].length)
  const strip = indents.length ? Math.min(...indents) : 0
  return lines.map((l) => l.slice(strip).replace(/\s+$/, '')).join('\n')
}

const tokenize = (src, lang) => {
  const tokens = []
  const keywords = KEYWORDS[lang]
  const constants = CONSTANTS[lang]
  const stack = []
  let inTag = false
  let closing = false
  let expectTag = false
  let cssDepth = 0
  let shCommand = true
  let i = 0
  const push = (text, kind) => {
    tokens.push({ text, kind })
    i += text.length
  }
  const lastSolid = () => {
    for (let k = tokens.length - 1; k >= 0; k--) if (tokens[k].kind !== 'space') return tokens[k]
    return null
  }
  const peek = (at) => {
    let k = at
    while (src[k] === ' ') k++
    return src[k] ?? ''
  }
  const classify = (word) => {
    const prev = lastSolid()
    const next = peek(i + word.length)
    if (constants.has(word)) return 'constant'
    if (lang === 'json') return 'plain'
    if (keywords.has(word)) return 'keyword'
    if (lang === 'tsx' && PRIMITIVES.has(word) && prev && /^(?::|<|\||&|,)$/.test(prev.text)) return 'type'
    if (prev && prev.text === '.') return next === '(' ? 'function' : 'property'
    if (prev && (prev.text === 'function' || prev.text === 'def')) return 'function'
    if (prev && prev.text === 'class') return 'type'
    if (next === '(') return 'function'
    if (lang === 'python' && (word === 'self' || word === 'cls')) return 'variable'
    if (/^[A-Z]/.test(word)) return 'type'
    return 'plain'
  }

  while (i < src.length) {
    const ch = src[i]
    if (ch === '\n') {
      push('\n', 'space')
      shCommand = true
      continue
    }
    let m = matchAt(RE.space, src, i)
    if (m) {
      push(m, 'space')
      continue
    }
    if (lang === 'tsx') {
      if (stack[stack.length - 1] === 'jsx' && !inTag && !expectTag) {
        if (ch === '<') {
          m = src[i + 1] === '/' ? '</' : '<'
          closing = m === '</'
          if (closing) stack.pop()
          push(m, 'punctuation')
          expectTag = true
          continue
        }
        if (ch === '{') {
          stack.push('brace')
          push('{', 'punctuation')
          continue
        }
        if ((m = matchAt(RE.jsxText, src, i))) {
          push(m, 'plain')
          continue
        }
      }
      if (expectTag) {
        expectTag = false
        if ((m = matchAt(RE.tagName, src, i))) {
          inTag = true
          push(m, 'tag')
          continue
        }
        if (ch === '>') {
          if (!closing) stack.push('jsx')
          closing = false
          push('>', 'punctuation')
          continue
        }
      }
      if (inTag) {
        if (src.startsWith('/>', i)) {
          inTag = false
          push('/>', 'punctuation')
          continue
        }
        if (ch === '>') {
          inTag = false
          if (!closing) stack.push('jsx')
          closing = false
          push('>', 'punctuation')
          continue
        }
        if (ch === '{') {
          stack.push('attr')
          inTag = false
          push('{', 'punctuation')
          continue
        }
        if ((m = matchAt(RE.dq, src, i) || matchAt(RE.sq, src, i))) {
          push(m, 'string')
          continue
        }
        if ((m = matchAt(RE.attrName, src, i))) {
          push(m, 'attribute')
          continue
        }
      }
      if (ch === '}') {
        if (stack.pop() === 'attr') inTag = true
        push('}', 'punctuation')
        continue
      }
      if (ch === '{') {
        stack.push('brace')
        push('{', 'punctuation')
        continue
      }
      if ((m = matchAt(RE.lineComment, src, i) || matchAt(RE.blockComment, src, i))) {
        push(m, 'comment')
        continue
      }
      if ((m = matchAt(RE.dq, src, i) || matchAt(RE.sq, src, i) || matchAt(RE.tpl, src, i))) {
        push(m, 'string')
        continue
      }
      if (ch === '<' && /[A-Za-z>]/.test(src[i + 1] ?? '')) {
        const prev = lastSolid()
        if (!prev || JSX_OPENERS.has(prev.text)) {
          closing = false
          expectTag = true
          push('<', 'punctuation')
          continue
        }
      }
    }
    if (lang === 'python') {
      if ((m = matchAt(RE.hashComment, src, i))) {
        push(m, 'comment')
        continue
      }
      if ((m = matchAt(RE.pyString, src, i))) {
        push(m, 'string')
        continue
      }
      if ((m = matchAt(RE.decorator, src, i))) {
        push(m, 'function')
        continue
      }
    }
    if (lang === 'json' && (m = matchAt(RE.dq, src, i))) {
      push(m, peek(i + m.length) === ':' ? 'attribute' : 'string')
      continue
    }
    if (lang === 'css') {
      if ((m = matchAt(RE.blockComment, src, i))) {
        push(m, 'comment')
        continue
      }
      if ((m = matchAt(RE.dq, src, i) || matchAt(RE.sq, src, i))) {
        push(m, 'string')
        continue
      }
      if (ch === '{') {
        cssDepth++
        push('{', 'punctuation')
        continue
      }
      if (ch === '}') {
        cssDepth = Math.max(0, cssDepth - 1)
        push('}', 'punctuation')
        continue
      }
      if ((m = matchAt(RE.atRule, src, i))) {
        push(m, 'keyword')
        continue
      }
      if ((cssDepth > 0 && (m = matchAt(RE.hexColor, src, i))) || (m = matchAt(RE.cssNumber, src, i))) {
        push(m, 'number')
        continue
      }
      if ((m = matchAt(RE.cssIdent, src, i))) {
        const prev = lastSolid()
        const next = peek(i + m.length)
        let kind = 'plain'
        if (cssDepth === 0 || next === '{' || next === ',') kind = 'tag'
        else if (next === ':' && (!prev || prev.text === '{' || prev.text === ';')) kind = 'attribute'
        else if (next === '(') kind = 'function'
        else if (constants.has(m)) kind = 'constant'
        push(m, kind)
        continue
      }
    }
    if (lang === 'bash') {
      if (ch === '#' && (i === 0 || /\s/.test(src[i - 1]))) {
        push(matchAt(RE.hashComment, src, i), 'comment')
        continue
      }
      if ((m = matchAt(RE.dq, src, i) || matchAt(RE.sq, src, i))) {
        shCommand = false
        push(m, 'string')
        continue
      }
      if ((m = matchAt(RE.shVar, src, i))) {
        shCommand = false
        push(m, 'variable')
        continue
      }
      if (ch === '-' && (i === 0 || /\s/.test(src[i - 1])) && (m = matchAt(RE.shFlag, src, i))) {
        push(m, 'attribute')
        continue
      }
      if ((m = matchAt(RE.shOp, src, i))) {
        shCommand = /^(?:\|\||&&|\||;|\()$/.test(m)
        push(m, 'punctuation')
        continue
      }
      if ((m = matchAt(RE.shWord, src, i))) {
        let kind = 'plain'
        if (keywords.has(m)) kind = 'keyword'
        else if (shCommand) {
          kind = 'function'
          shCommand = false
        } else if (/^\d+$/.test(m)) kind = 'number'
        push(m, kind)
        continue
      }
    }
    if ((m = matchAt(RE.number, src, i))) {
      push(m, 'number')
      continue
    }
    if ((m = matchAt(RE.ident, src, i))) {
      push(m, classify(m))
      continue
    }
    if ((m = matchAt(RE.operator, src, i))) {
      push(m, 'punctuation')
      continue
    }
    push(ch, 'plain')
  }
  return tokens
}

const splitLines = (tokens) => {
  const lines = [[]]
  for (const token of tokens) {
    token.text.split('\n').forEach((part, i) => {
      if (i > 0) lines.push([])
      if (part) lines[lines.length - 1].push({ text: part, kind: token.kind })
    })
  }
  return lines
}

const parseFocus = (highlight, lineCount) => {
  if (!highlight) return null
  const set = new Set()
  const add = (n) => {
    if (Number.isInteger(n) && n >= 1 && n <= lineCount) set.add(n - 1)
  }
  if (Array.isArray(highlight)) highlight.forEach(add)
  else
    highlight.split(',').forEach((part) => {
      const [a, b] = part.split('-').map((s) => parseInt(s.trim(), 10))
      if (!Number.isFinite(a)) return
      const end = Number.isFinite(b) ? b : a
      for (let n = a; n <= end; n++) add(n)
    })
  return set.size ? set : null
}

const matchTokens = (from, to) => {
  const n = from.length
  const m = to.length
  const result = new Int32Array(m).fill(-1)
  if (!n || !m || n * m > 2e6) return result
  const w = m + 1
  const table = new Uint16Array((n + 1) * w)
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      table[i * w + j] = from[i] === to[j] ? table[(i + 1) * w + j + 1] + 1 : Math.max(table[(i + 1) * w + j], table[i * w + j + 1])
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (from[i] === to[j]) {
      result[j] = i
      i++
      j++
    } else if (table[(i + 1) * w + j] >= table[i * w + j + 1]) i++
    else j++
  }
  return result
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

const CodeMorph = forwardRef(function CodeMorph(
  {
    steps = DEFAULT_STEPS,
    language = 'tsx',
    chrome = 'tabs',
    frame = 'inset',
    dots = 'mono',
    theme = 'auto',
    accentColor,
    windowColor,
    textColor,
    fontFamily,
    fontSize = 13,
    lineHeight = 1.7,
    radius = 16,
    height = 'auto',
    lineNumbers = true,
    focus = true,
    fit = true,
    duration = 800,
    interval = 4200,
    autoplay = true,
    loop = true,
    pauseOnHover = true,
    copyable = true,
    defaultStep = 0,
    onStepChange,
    className,
    style,
  },
  ref,
) {
  const rootRef = useRef(null)
  const bodyRef = useRef(null)
  const probeRef = useRef(null)
  const tabsRef = useRef(null)
  const sweepRef = useRef(null)
  const tabRefs = useRef([])
  const sceneRef = useRef(null)
  const nextId = useRef(1)
  const elapsed = useRef(0)
  const hovering = useRef(false)
  const timers = useRef([])
  const onStepRef = useRef(onStepChange)
  const reduced = useSyncExternalStore(...reducedMotionStore)
  const [scene, setSceneState] = useState(null)
  const [metrics, setMetrics] = useState(null)
  const [bodyWidth, setBodyWidth] = useState(0)
  const dark = useAutoTheme(rootRef, theme)
  const [playing, setPlaying] = useState(autoplay)
  const [copied, setCopied] = useState(false)
  const [pill, setPill] = useState({ left: 0, width: 0 })

  useEffect(() => {
    onStepRef.current = onStepChange
  })

  const stepsKey = JSON.stringify([steps.length ? steps : DEFAULT_STEPS, language])
  const parsed = useMemo(() => {
    const [list, lang] = JSON.parse(stepsKey)
    return list.map((step, index) => {
      const code = normalize(step.code ?? '')
      const lines = splitLines(tokenize(code, step.language ?? lang))
      const flat = []
      lines.forEach((line, lineIndex) =>
        line.forEach((token) => {
          if (token.kind !== 'space') flat.push({ text: token.text, kind: token.kind, line: lineIndex })
        }),
      )
      return {
        code,
        lines,
        flat,
        focus: parseFocus(step.highlight, lines.length),
        label: step.label || step.file || `Step ${index + 1}`,
        file: step.file || step.label || '',
      }
    })
  }, [stepsKey])

  const count = parsed.length
  const size = clamp(num(fontSize, 13), 9, 24)
  const leading = clamp(num(lineHeight, 1.7), 1.2, 2.4)
  const mono = fontFamily || 'var(--font-mono, ui-monospace), ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace'
  const rowHeight = size * leading
  const morphMs = clamp(num(duration, 800), 0, 4000)
  const corner = clamp(num(radius, 14), 0, 40)
  const inset = frame === 'inset'
  const innerCorner = Math.max(0, corner - 4)
  const barHeight = inset ? 38 : 40
  const barPad = (barHeight - 28) / 2
  const pillRadius = clamp(corner - barPad, 4, 11)
  const maxLines = parsed.reduce((max, step) => Math.max(max, step.lines.length), 1)
  const gutterDigits = String(maxLines).length

  const setScene = useCallback((next) => {
    sceneRef.current = next
    setSceneState(next)
  }, [])

  const later = useCallback((fn, ms) => {
    const win = rootRef.current?.ownerDocument.defaultView ?? window
    const id = win.setTimeout(() => {
      timers.current = timers.current.filter((t) => t !== id)
      fn()
    }, ms)
    timers.current.push(id)
  }, [])

  const settleEnter = useCallback(() => {
    const win = rootRef.current?.ownerDocument.defaultView ?? window
    win.requestAnimationFrame(() =>
      win.requestAnimationFrame(() => {
        const current = sceneRef.current
        if (!current) return
        if (current.instant || current.glyphs.some((g) => g.state === 'enter')) {
          setScene({ ...current, instant: false, glyphs: current.glyphs.map((g) => (g.state === 'enter' ? { ...g, state: 'in' } : g)) })
        }
      }),
    )
  }, [setScene])

  const buildScene = useCallback(
    (stepIndex, items) => {
      const step = parsed[stepIndex]
      const layout = items[stepIndex]
      return {
        step: stepIndex,
        instant: true,
        glyphs: step.flat.map((token, index) => ({
          id: nextId.current++,
          index,
          text: token.text,
          kind: token.kind,
          line: token.line,
          x: layout?.xs[index] ?? 0,
          state: 'in',
          delay: 0,
        })),
      }
    },
    [parsed],
  )

  useLayoutEffect(() => {
    const probe = probeRef.current
    if (!probe) return
    const doc = probe.ownerDocument
    let cancelled = false
    const run = () => {
      if (cancelled) return
      const ruler = probe.querySelector('[data-probe]')
      const char = ruler ? ruler.getBoundingClientRect().width / 10 : 0.6 * size
      const items = []
      probe.querySelectorAll('[data-step]').forEach((stepEl) => {
        const box = stepEl.getBoundingClientRect()
        const xs = []
        let width = 0
        stepEl.querySelectorAll('[data-token]').forEach((tokenEl) => {
          const r = tokenEl.getBoundingClientRect()
          const x = r.left - box.left
          xs.push(x)
          width = Math.max(width, x + r.width)
        })
        items.push({ xs, width })
      })
      setMetrics({ items, char })
      const current = sceneRef.current
      const stepIndex = clamp(current ? current.step : Math.round(num(defaultStep, 0)), 0, Math.max(0, items.length - 1))
      if (
        current &&
        current.glyphs.length &&
        current.step === stepIndex &&
        current.glyphs.every((g) => g.state === 'exit' || g.index < (items[stepIndex]?.xs.length ?? 0))
      ) {
        const layout = items[stepIndex]
        if (current.glyphs.filter((g) => g.state !== 'exit').every((g) => parsed[stepIndex].flat[g.index]?.text === g.text)) {
          setScene({
            ...current,
            instant: true,
            glyphs: current.glyphs
              .filter((g) => g.state !== 'exit')
              .map((g) => ({ ...g, x: layout?.xs[g.index] ?? g.x, state: 'in', delay: 0 })),
          })
          settleEnter()
          return
        }
      }
      setScene(buildScene(stepIndex, items))
      settleEnter()
    }
    run()
    const fonts = doc.fonts
    if (fonts) {
      fonts.ready.then(run).catch(() => {})
      fonts.addEventListener?.('loadingdone', run)
    }
    return () => {
      cancelled = true
      fonts?.removeEventListener?.('loadingdone', run)
    }
  }, [parsed, mono, size, leading, setScene, buildScene, settleEnter, defaultStep])

  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    const measure = () => setBodyWidth(el.clientWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    setPlaying(autoplay)
  }, [autoplay])

  useEffect(() => {
    const el = rootRef.current
    return () => {
      const win = el?.ownerDocument.defaultView ?? window
      timers.current.forEach((id) => win.clearTimeout(id))
      timers.current = []
    }
  }, [])

  const goTo = useCallback(
    (target) => {
      const current = sceneRef.current
      if (!current || !metrics) return
      const stepIndex = ((Math.round(target) % count) + count) % count
      if (stepIndex === current.step) return
      const next = parsed[stepIndex]
      const layout = metrics.items[stepIndex]
      if (!next || !layout) return
      const live = current.glyphs.filter((g) => g.state !== 'exit')
      const map = matchTokens(
        live.map((g) => g.text),
        next.flat.map((t) => t.text),
      )
      const used = new Uint8Array(live.length)
      map.forEach((from) => {
        if (from >= 0) used[from] = 1
      })
      next.flat.forEach((token, j) => {
        if (map[j] >= 0 || token.text.length < 2 || token.kind === 'punctuation' || token.kind === 'comment') return
        let best = -1
        let bestScore = Infinity
        live.forEach((g, k) => {
          if (used[k] || g.text !== token.text || Math.abs(g.line - token.line) > 24) return
          const score = Math.abs(g.line - token.line) + Math.abs(g.x - layout.xs[j]) / 400
          if (score < bestScore) {
            bestScore = score
            best = k
          }
        })
        if (best >= 0) {
          map[j] = best
          used[best] = 1
        }
      })
      let firstNewLine = Infinity
      next.flat.forEach((token, j) => {
        if (map[j] < 0) firstNewLine = Math.min(firstNewLine, token.line)
      })
      const glyphs = next.flat.map((token, j) => {
        const x = layout.xs[j] ?? 0
        return map[j] >= 0
          ? { id: live[map[j]].id, index: j, text: token.text, kind: token.kind, line: token.line, x, state: 'in', delay: 0 }
          : {
              id: nextId.current++,
              index: j,
              text: token.text,
              kind: token.kind,
              line: token.line,
              x,
              state: reduced ? 'in' : 'enter',
              delay: Math.round(0.6 * morphMs + Math.min(120, (token.line - firstNewLine) * 14)),
            }
      })
      if (!reduced) {
        live.forEach((g, k) => {
          if (!used[k]) glyphs.push({ ...g, state: 'exit', delay: 0 })
        })
      }
      glyphs.sort((a, b) => a.id - b.id)
      setScene({ step: stepIndex, glyphs, instant: reduced })
      elapsed.current = 0
      onStepRef.current?.(stepIndex)
      if (!reduced) {
        settleEnter()
        later(() => {
          const s = sceneRef.current
          if (s && s.glyphs.some((g) => g.state === 'exit')) setScene({ ...s, glyphs: s.glyphs.filter((g) => g.state !== 'exit') })
        }, morphMs + 60)
      }
    },
    [setScene, count, later, metrics, parsed, reduced, settleEnter, morphMs],
  )

  const activeStep = scene?.step ?? clamp(Math.round(num(defaultStep, 0)), 0, count - 1)

  const advance = useCallback(() => {
    const current = sceneRef.current
    if (!current) return
    if (!loop && current.step >= count - 1) {
      setPlaying(false)
      return
    }
    goTo(current.step + 1)
  }, [count, goTo, loop])

  const running = playing && count > 1 && !reduced && !!metrics

  useEffect(() => {
    const el = rootRef.current
    const sweep = sweepRef.current
    if (!el) return
    if (!running) {
      if (sweep) sweep.style.transform = 'scaleX(0)'
      return
    }
    const doc = el.ownerDocument
    const win = doc.defaultView ?? window
    const period = Math.max(morphMs + 400, num(interval, 4200))
    let raf = 0
    let last = 0
    let visible = false
    const frameFn = (now) => {
      raf = 0
      const dt = last ? Math.min(64, now - last) : 0
      last = now
      if (!(pauseOnHover && hovering.current)) elapsed.current += dt
      const p = clamp(elapsed.current / period, 0, 1)
      if (sweepRef.current) sweepRef.current.style.transform = `scaleX(${p})`
      if (p >= 1) {
        elapsed.current = 0
        advance()
      }
      if (visible && !doc.hidden) raf = win.requestAnimationFrame(frameFn)
    }
    const start = () => {
      if (raf || !visible || doc.hidden) return
      last = 0
      raf = win.requestAnimationFrame(frameFn)
    }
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
      io.disconnect()
      doc.removeEventListener('visibilitychange', onVisibility)
      win.cancelAnimationFrame(raf)
    }
  }, [advance, interval, pauseOnHover, running, morphMs])

  useLayoutEffect(() => {
    const strip = tabsRef.current
    const tab = tabRefs.current[activeStep]
    if (!strip || !tab) return
    const next = { left: tab.offsetLeft, width: tab.offsetWidth }
    setPill((prev) => (prev.left === next.left && prev.width === next.width ? prev : next))
    const scrollTo = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2
    if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: Math.max(0, scrollTo), behavior: reduced ? 'auto' : 'smooth' })
  }, [activeStep, chrome, size, parsed, bodyWidth, reduced, metrics])

  useImperativeHandle(
    ref,
    () => ({
      next: () => goTo((sceneRef.current?.step ?? 0) + 1),
      prev: () => goTo((sceneRef.current?.step ?? 0) - 1),
      goTo: (i) => goTo(i),
      play: () => setPlaying(true),
      pause: () => setPlaying(false),
    }),
    [goTo],
  )

  const palette = (() => {
    if (dark) {
      const text = textColor || '#E7E7EA'
      const accent = accentColor || '#A99BFF'
      return {
        surface: windowColor || '#111113',
        pill: 'rgba(255,255,255,0.075)',
        sweep: 'rgba(255,255,255,0.055)',
        frame: `color-mix(in srgb, ${windowColor || '#111113'} 94%, #ffffff)`,
        frameShadow: '0 0 0 1px rgba(255,255,255,0.06), 0 24px 60px -16px rgba(0,0,0,0.65)',
        panel: 'inset 0 0 0 1px rgba(255,255,255,0.06)',
        bar: 'rgba(255,255,255,0.025)',
        text,
        muted: '#8C8C95',
        dim: '#55555E',
        accent,
        shadow: '0 0 0 1px rgba(255,255,255,0.07), 0 24px 60px -16px rgba(0,0,0,0.65)',
        dot: 'rgba(255,255,255,0.14)',
        hover: 'rgba(255,255,255,0.07)',
        syntax: {
          plain: text,
          property: text,
          keyword: accent,
          string: '#86E1A1',
          number: '#FFA07A',
          constant: '#FFA07A',
          comment: '#66666F',
          function: '#7DB4FF',
          type: '#6FD3CF',
          tag: '#FF8FAB',
          attribute: '#F2C27B',
          punctuation: '#8C8C95',
          variable: '#6FD3CF',
        },
      }
    }
    const text = textColor || '#18181B'
    const accent = accentColor || '#5227FF'
    return {
      surface: windowColor || '#FFFFFF',
      pill: 'rgba(0,0,0,0.05)',
      sweep: 'rgba(0,0,0,0.045)',
      frame: `color-mix(in srgb, ${windowColor || '#FFFFFF'} 96%, #000000)`,
      frameShadow: '0 0 0 1px rgba(0,0,0,0.05), 0 16px 40px -14px rgba(0,0,0,0.14)',
      panel: 'inset 0 0 0 1px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
      bar: 'rgba(0,0,0,0.022)',
      text,
      muted: '#71717A',
      dim: '#B4B4BC',
      accent,
      shadow: '0 0 0 1px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04), 0 16px 40px -14px rgba(0,0,0,0.16)',
      dot: 'rgba(0,0,0,0.12)',
      hover: 'rgba(0,0,0,0.05)',
      syntax: {
        plain: text,
        property: text,
        keyword: accent,
        string: '#0B7A3E',
        number: '#C2410C',
        constant: '#C2410C',
        comment: '#A1A1AA',
        function: '#1D5FD1',
        type: '#0F7C86',
        tag: '#C2185B',
        attribute: '#9A6700',
        punctuation: '#71717A',
        variable: '#0F7C86',
      },
    }
  })()

  const current = parsed[activeStep]
  const focusSet = focus ? (current?.focus ?? null) : null
  const focusRanges = toRanges(focusSet)
  const bandCount = parsed.reduce((max, step) => Math.max(max, toRanges(focus ? step.focus : null).length), 0)
  const charWidth = metrics?.char ?? 0.6 * size
  const gutter = lineNumbers ? (gutterDigits + 2) * charWidth : 0
  const contentWidth = gutter + (metrics ? metrics.items.reduce((max, item) => Math.max(max, item.width), 0) : 0)
  const sidePad = bodyWidth > 0 && bodyWidth < 440 ? 14 : 20
  const available = Math.max(0, bodyWidth - 2 * sidePad)
  const scale = fit && contentWidth > 0 && available > 0 ? Math.min(1, available / contentWidth) : 1
  const contentHeight = maxLines * rowHeight
  const lineCount = current?.lines.length ?? 0
  const fadeMs = Math.round(0.4 * morphMs)
  const exitMs = Math.round(0.32 * morphMs)
  const instant = reduced || !scene || scene.instant
  const topPad = chrome === 'none' ? 18 : 14

  const copyCode = () => {
    const doc = rootRef.current?.ownerDocument ?? document
    const win = doc.defaultView ?? window
    const text = parsed[activeStep]?.code ?? ''
    const done = () => {
      setCopied(true)
      win.setTimeout(() => setCopied(false), 1400)
    }
    const fallback = () => {
      const area = doc.createElement('textarea')
      area.value = text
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
    if (clipboard?.writeText) clipboard.writeText(text).then(done, fallback)
    else fallback()
  }

  const onTabKey = (event, index) => {
    let next = -1
    if (event.key === 'ArrowRight') next = (index + 1) % count
    else if (event.key === 'ArrowLeft') next = (index - 1 + count) % count
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = count - 1
    if (next < 0) return
    event.preventDefault()
    tabRefs.current[next]?.focus()
    goTo(next)
  }

  const bar =
    chrome === 'none' ? null : (
      <div
        style={{
          position: 'relative',
          flex: 'none',
          height: barHeight,
          display: 'flex',
          alignItems: 'stretch',
          background: inset ? 'transparent' : palette.bar,
          paddingLeft: chrome === 'tabs' ? barPad : inset ? 13 : 14,
          paddingRight: barPad,
        }}
      >
        {chrome === 'window' ? (
          <>
            <div aria-hidden="true" style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
              {(dots === 'color' ? ['#FF5F57', '#FEBC2E', '#28C840'] : [palette.dot, palette.dot, palette.dot]).map((color, i) => (
                <span key={i} style={{ width: 11, height: 11, borderRadius: 999, background: color }} />
              ))}
            </div>
            <div
              key={current?.file}
              aria-hidden="true"
              ref={(el) => {
                if (el && !reduced && typeof el.animate === 'function') el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' })
              }}
              style={{
                position: 'absolute',
                left: 76,
                right: 76,
                top: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: SANS,
                fontSize: 12,
                fontWeight: 500,
                color: palette.muted,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                pointerEvents: 'none',
              }}
            >
              {current?.file}
            </div>
            <div style={{ flex: '1 1 auto' }} />
          </>
        ) : (
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Code steps"
            style={{
              position: 'relative',
              flex: '1 1 auto',
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              overflowX: 'auto',
              overflowY: 'hidden',
              scrollbarWidth: 'none',
            }}
          >
            {count > 0 ? (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: pill.left,
                  width: pill.width,
                  height: 28,
                  marginTop: -14,
                  borderRadius: pillRadius,
                  overflow: 'hidden',
                  background: palette.pill,
                  opacity: Number(!!pill.width),
                  transition: reduced ? 'none' : 'left 420ms cubic-bezier(0.22, 1, 0.36, 1), width 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div ref={sweepRef} style={{ position: 'absolute', inset: 0, background: palette.sweep, transformOrigin: '0 50%', transform: 'scaleX(0)' }} />
              </div>
            ) : null}
            {parsed.map((step, i) => (
              <button
                key={i}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                type="button"
                role="tab"
                aria-selected={i === activeStep}
                tabIndex={i === activeStep ? 0 : -1}
                onClick={() => goTo(i)}
                onKeyDown={(event) => onTabKey(event, i)}
                style={{
                  position: 'relative',
                  flex: 'none',
                  boxSizing: 'border-box',
                  height: 28,
                  padding: '0 11px',
                  border: 0,
                  borderRadius: pillRadius,
                  background: 'transparent',
                  fontFamily: SANS,
                  fontSize: 12.5,
                  fontWeight: 500,
                  letterSpacing: '0.005em',
                  color: i === activeStep ? palette.text : palette.muted,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'color 220ms ease',
                  outlineOffset: 2,
                }}
              >
                {step.label}
              </button>
            ))}
          </div>
        )}
        {copyable ? (
          <button
            type="button"
            aria-label={copied ? 'Copied' : 'Copy code'}
            onClick={copyCode}
            onMouseEnter={(event) => (event.currentTarget.style.background = palette.hover)}
            onMouseLeave={(event) => (event.currentTarget.style.background = 'transparent')}
            style={{
              flex: 'none',
              alignSelf: 'center',
              boxSizing: 'border-box',
              width: 28,
              height: 28,
              padding: 0,
              display: 'grid',
              placeItems: 'center',
              border: 0,
              borderRadius: pillRadius,
              background: 'transparent',
              color: copied ? palette.syntax.string : palette.muted,
              cursor: 'pointer',
              transition: 'background-color 160ms ease, color 160ms ease',
            }}
          >
            <CopyIcon done={copied} />
          </button>
        ) : null}
      </div>
    )

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={current?.file ? `Code example, ${current.file}` : 'Code example'}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') hovering.current = true
      }}
      onPointerLeave={() => {
        hovering.current = false
      }}
      className={cn('relative isolate flex w-full flex-col overflow-hidden', className)}
      style={{
        height: height === 'auto' ? undefined : height,
        borderRadius: corner,
        background: inset ? palette.frame : palette.surface,
        boxShadow: inset ? palette.frameShadow : palette.shadow,
        color: palette.text,
        ...style,
      }}
    >
      {bar}
      <div
        style={{
          position: 'relative',
          flex: height === 'auto' ? 'none' : '1 1 auto',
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
          ref={bodyRef}
          style={{
            position: 'relative',
            flex: height === 'auto' ? 'none' : '1 1 auto',
            minHeight: 0,
            overflow: 'hidden',
            padding: `${topPad}px ${sidePad}px 18px`,
            WebkitMaskImage: !fit && contentWidth > available ? 'linear-gradient(to right, #000 calc(100% - 40px), transparent)' : undefined,
            maskImage: !fit && contentWidth > available ? 'linear-gradient(to right, #000 calc(100% - 40px), transparent)' : undefined,
          }}
        >
          <pre style={{ position: 'absolute', width: 1, height: 1, margin: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'pre' }}>{current?.code}</pre>
          {Array.from({ length: bandCount }, (_, i) => {
            const range = focusRanges[i]
            const start = range ? range[0] : (focusRanges[focusRanges.length - 1]?.[0] ?? 0)
            const span = range ? range[1] - range[0] + 1 : 1
            return (
              <div
                key={i}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: topPad + start * rowHeight * scale,
                  height: span * rowHeight * scale,
                  background: `color-mix(in srgb, ${palette.accent} ${dark ? 11 : 7}%, transparent)`,
                  boxShadow: `inset 2px 0 0 ${palette.accent}`,
                  opacity: Number(!!range),
                  transition: instant ? 'none' : `top ${morphMs}ms ${MORPH_EASE}, height ${morphMs}ms ${MORPH_EASE}, opacity ${fadeMs}ms ease`,
                }}
              />
            )
          })}
          <div style={{ position: 'relative', width: contentWidth * scale, height: contentHeight * scale }}>
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: contentWidth,
                height: contentHeight,
                transform: scale === 1 ? undefined : `scale(${scale})`,
                transformOrigin: '0 0',
                fontFamily: mono,
                fontSize: size,
                lineHeight: `${rowHeight}px`,
                whiteSpace: 'pre',
                fontVariantLigatures: 'none',
                userSelect: 'none',
                WebkitUserSelect: 'none',
              }}
            >
              {lineNumbers
                ? Array.from({ length: maxLines }, (_, i) => (
                    <span
                      key={`n${i}`}
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: i * rowHeight,
                        width: gutterDigits * charWidth,
                        textAlign: 'right',
                        color: focusSet && focusSet.has(i) ? palette.muted : palette.dim,
                        opacity: Number(i < lineCount),
                        transition: instant
                          ? 'none'
                          : i < lineCount
                            ? `opacity ${fadeMs}ms ease ${Math.round(0.6 * morphMs)}ms, color ${morphMs}ms ease`
                            : `opacity ${exitMs}ms ease, color ${morphMs}ms ease`,
                      }}
                    >
                      {i + 1}
                    </span>
                  ))
                : null}
              {scene
                ? scene.glyphs.map((glyph) => {
                    const shown = glyph.state === 'in'
                    return (
                      <span
                        key={glyph.id}
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          transform: `translate3d(${gutter + glyph.x}px, ${glyph.line * rowHeight}px, 0)`,
                          color: palette.syntax[glyph.kind],
                          fontStyle: glyph.kind === 'comment' ? 'italic' : undefined,
                          opacity: shown ? (focusSet && !focusSet.has(glyph.line) ? 0.32 : 1) : 0,
                          filter: shown ? 'none' : 'blur(3px)',
                          transition: instant
                            ? 'none'
                            : glyph.state === 'exit'
                              ? `opacity ${exitMs}ms ease, filter ${exitMs}ms ease`
                              : `transform ${morphMs}ms ${MORPH_EASE}, color ${morphMs}ms ease, opacity ${fadeMs}ms ease ${glyph.delay}ms, filter ${fadeMs}ms ease ${glyph.delay}ms`,
                        }}
                      >
                        {glyph.text}
                      </span>
                    )
                  })
                : (current?.lines ?? []).map((line, i) => (
                    <div key={i} style={{ position: 'absolute', left: gutter, top: i * rowHeight }}>
                      {line.map((token, j) => (
                        <span key={j} style={{ color: token.kind === 'space' ? undefined : palette.syntax[token.kind] }}>
                          {token.text}
                        </span>
                      ))}
                    </div>
                  ))}
            </div>
          </div>
          <div
            ref={probeRef}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 'max-content',
              visibility: 'hidden',
              pointerEvents: 'none',
              fontFamily: mono,
              fontSize: size,
              lineHeight: `${rowHeight}px`,
              whiteSpace: 'pre',
              fontVariantLigatures: 'none',
            }}
          >
            <span data-probe="">0000000000</span>
            {parsed.map((step, i) => (
              <div key={i} data-step="" style={{ position: 'absolute', left: 0, top: 0 }}>
                {step.lines.map((line, j) => (
                  <div key={j} style={{ height: rowHeight }}>
                    {line.map((token, k) =>
                      token.kind === 'space' ? (
                        <span key={k}>{token.text}</span>
                      ) : (
                        <span key={k} data-token="">
                          {token.text}
                        </span>
                      ),
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
})

CodeMorph.displayName = 'CodeMorph'

export default CodeMorph
