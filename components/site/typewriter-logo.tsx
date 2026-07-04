'use client'

import { useEffect, useState } from 'react'

const PHRASES = ['jyza.dev', 'fullstack dev', 'цифровые продукты']

const TYPE_MS = 90
const DELETE_MS = 45
const HOLD_MS = 2600
const HOLD_EMPTY_MS = 350

/**
 * Logo that types phrases like a terminal prompt:
 * "/ jyza.dev /" — the trailing slash is the text cursor and blinks.
 * Types a phrase, holds, deletes it, then types the next one in a loop.
 */
export function TypewriterLogo() {
  const [text, setText] = useState(PHRASES[0])
  const [phase, setPhase] = useState<'hold' | 'deleting' | 'typing'>('hold')
  const [index, setIndex] = useState(0)

  useEffect(() => {
    // Skip the animation entirely for reduced-motion users
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let timeout: ReturnType<typeof setTimeout>

    if (phase === 'hold') {
      timeout = setTimeout(() => setPhase('deleting'), HOLD_MS)
    } else if (phase === 'deleting') {
      if (text.length > 0) {
        timeout = setTimeout(() => setText(text.slice(0, -1)), DELETE_MS)
      } else {
        timeout = setTimeout(() => {
          setIndex((index + 1) % PHRASES.length)
          setPhase('typing')
        }, HOLD_EMPTY_MS)
      }
    } else {
      const target = PHRASES[index]
      if (text.length < target.length) {
        timeout = setTimeout(() => setText(target.slice(0, text.length + 1)), TYPE_MS)
      } else {
        setPhase('hold')
      }
    }

    return () => clearTimeout(timeout)
  }, [phase, text, index])

  return (
    <span className="font-mono text-sm tracking-tight text-foreground">
      <span className="text-accent">/</span>{' '}
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">jyza.dev</span>{' '}
      <span className="animate-cursor-blink text-accent" aria-hidden="true">
        /
      </span>
    </span>
  )
}
