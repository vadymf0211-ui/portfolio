'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const [hovering, setHovering] = useState(false)
  const hoveringRef = useRef(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 300, damping: 30, mass: 0.6 })
  const ringY = useSpring(y, { stiffness: 300, damping: 30, mass: 0.6 })

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)')
    if (!finePointer.matches) return
    setEnabled(true)
    document.documentElement.classList.add('custom-cursor-active')

    const onMove = (e: MouseEvent) => {
      // Motion values bypass React entirely — no re-render per move
      x.set(e.clientX)
      y.set(e.clientY)
      const target = e.target as HTMLElement
      const isHovering = !!target.closest('a, button, [role="button"], input, textarea, select, label')
      // Only touch React state on actual transitions (rare), not every move
      if (isHovering !== hoveringRef.current) {
        hoveringRef.current = isHovering
        setHovering(isHovering)
      }
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      document.documentElement.classList.remove('custom-cursor-active')
    }
  }, [x, y])

  if (!enabled) return null

  return (
    <>
      <motion.div
        aria-hidden="true"
        data-cursor
        className="pointer-events-none fixed left-0 top-0 z-[100] size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
        style={{ x, y }}
      />
      <motion.div
        aria-hidden="true"
        data-cursor
        className="pointer-events-none fixed left-0 top-0 z-[100] -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/30"
        style={{ x: ringX, y: ringY }}
        animate={{ width: hovering ? 44 : 28, height: hovering ? 44 : 28, opacity: hovering ? 0.9 : 0.5 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      />
    </>
  )
}
