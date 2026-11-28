"use client";

import { Children, useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import './elastic-stick.css'

function elasticOut(amount) {
  if (amount <= 0) return 0
  if (amount >= 1) return 1
  const wave = (2 * Math.PI) / 3
  return 2 ** (-10 * amount) * Math.sin((amount * 10 - 0.75) * wave) + 1
}

function StickItem({ progress, index, stagger, children }) {
  const y = useTransform(progress, (value) => {
    const start = index * stagger
    const span = Math.max(0.15, 1 - start)
    const amount = Math.min(1, Math.max(0, (value - start) / span))
    const settled = elasticOut(amount)
    return `${(1 - settled) * 120}%`
  })

  return (
    <motion.div className="elastic-stick__item" style={{ y }}>
      {children}
    </motion.div>
  )
}

export function ElasticStick({
  children,
  staggerValue = 0.03,
  scrollDistance = 400,
  overlap = 0,
  scrollContainer = undefined,
  header = /** @type {import('react').ReactNode} */ (null),
  columns = 0,
}) {
  const target = useRef(null)
  const { scrollYProgress } = useScroll({
    container: scrollContainer,
    target,
    offset: ['start start', 'end end'],
  })
  const items = Children.toArray(children)

  return (
    <section
      ref={target}
      className="elastic-stick"
      style={{
        height: `${scrollDistance + 100}vh`,
        margin: `${-overlap / 2}vh 0`,
      }}
    >
      <div className="elastic-stick__pin">
        {header}
        <div className="elastic-stick__row" style={{ '--stick-count': columns || items.length }}>
          {items.map((child, index) => (
            <StickItem key={index} progress={scrollYProgress} index={index} stagger={staggerValue}>
              {child}
            </StickItem>
          ))}
        </div>
      </div>
    </section>
  )
}
