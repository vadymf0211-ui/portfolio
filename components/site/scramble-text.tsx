'use client'

import { useEffect, useRef, useState } from 'react'

const GLYPHS = '!<>-_\\/[]{}—=+*^?#$%&@01'

/**
 * Decodes text from random glyphs into the final string — the classic
 * "hacker decode" effect, implemented with rAF (no intervals, no re-layout).
 */
export function ScrambleText({
  text,
  delay = 0,
  className,
  scrambleOnHover = false,
}: {
  text: string
  delay?: number
  className?: string
  scrambleOnHover?: boolean
}) {
  const [display, setDisplay] = useState(() => text.replace(/[^\s]/g, '\u00A0'))
  const rafRef = useRef(0)
  const doneRef = useRef(false)

  const run = () => {
    cancelAnimationFrame(rafRef.current)
    const start = performance.now()
    const duration = 90 + text.length * 45

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const solved = Math.floor(t * text.length)
      let out = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (ch === ' ') {
          out += ' '
        } else if (i < solved) {
          out += ch
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        }
      }
      setDisplay(out)
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setDisplay(text)
        doneRef.current = true
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDisplay(text)
      doneRef.current = true
      return
    }
    const timer = setTimeout(run, delay)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(rafRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, delay])

  return (
    <span
      className={className}
      onMouseEnter={scrambleOnHover && doneRef.current ? run : undefined}
      aria-label={text}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  )
}
