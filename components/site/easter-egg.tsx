'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const SECRET = 'jyza'

/**
 * Type "jyza" anywhere (outside inputs) to trigger party mode:
 * the accent color cycles through the hue wheel for a few seconds.
 */
export function EasterEgg() {
  const [active, setActive] = useState(false)

  useEffect(() => {
    let progress = 0
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const key = e.key.toLowerCase()
      progress = key === SECRET[progress] ? progress + 1 : key === SECRET[0] ? 1 : 0
      if (progress === SECRET.length) {
        progress = 0
        setActive(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!active) return
    document.documentElement.classList.add('party-mode')
    const id = setTimeout(() => {
      document.documentElement.classList.remove('party-mode')
      setActive(false)
    }, 5000)
    return () => {
      clearTimeout(id)
      document.documentElement.classList.remove('party-mode')
    }
  }, [active])

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.97 }}
          className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full border bg-card px-5 py-2.5 font-mono text-xs text-foreground shadow-lg"
          role="status"
        >
          <span className="text-accent">jyza</span> mode — вы нашли пасхалку
        </motion.div>
      )}
    </AnimatePresence>
  )
}
