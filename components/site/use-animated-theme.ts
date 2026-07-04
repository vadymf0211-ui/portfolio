'use client'

import { useCallback } from 'react'
import { useTheme } from 'next-themes'

type DocumentWithViewTransition = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> }
}

export function useAnimatedTheme() {
  const { setTheme, resolvedTheme } = useTheme()

  const toggleTheme = useCallback(
    (event?: { clientX: number; clientY: number }) => {
      const next = resolvedTheme === 'dark' ? 'light' : 'dark'
      const doc = document as DocumentWithViewTransition

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (!doc.startViewTransition || prefersReduced) {
        setTheme(next)
        return
      }

      const x = event?.clientX ?? window.innerWidth - 40
      const y = event?.clientY ?? window.innerHeight / 2
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      )

      // Pause expensive layers (aurora beams, blurs, cursor) while the
      // browser snapshots and animates the transition — keeps it at 60fps.
      const root = document.documentElement
      root.classList.add('theme-transitioning')

      const transition = doc.startViewTransition(() => {
        setTheme(next)
      })

      transition.ready
        .then(() => {
          const anim = root.animate(
            {
              clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxRadius}px at ${x}px ${y}px)`],
            },
            {
              duration: 420,
              easing: 'ease-out',
              pseudoElement: '::view-transition-new(root)',
            },
          )
          return anim.finished
        })
        .catch(() => {})
        .finally(() => {
          root.classList.remove('theme-transitioning')
        })
    },
    [resolvedTheme, setTheme],
  )

  return { toggleTheme, resolvedTheme }
}
