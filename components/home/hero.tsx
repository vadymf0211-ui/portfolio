'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, ArrowDown } from 'lucide-react'
import { Magnetic } from '@/components/site/magnetic'
import { ScrambleText } from '@/components/site/scramble-text'
import { Constellation } from './constellation'

/** Live clock in the visitor's own timezone — ticks once a second, hydration-safe. */
function LiveStatus() {
  const [time, setTime] = useState<string | null>(null)
  const [place, setPlace] = useState<string | null>(null)

  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    // "Europe/Warsaw" -> "Warsaw", "America/New_York" -> "New York"
    setPlace(tz.split('/').pop()?.replace(/_/g, ' ') ?? null)

    const fmt = new Intl.DateTimeFormat('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: tz,
    })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div data-x="LiveStatus · Intl.DateTimeFormat" className="flex items-center gap-5 font-mono text-xs text-muted-foreground">
      <span className="flex items-center gap-2">
        <span className="relative flex size-2" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>
        открыт к проектам
      </span>
      <span className="hidden tabular-nums sm:inline" suppressHydrationWarning>
        {place ?? '...'} {time ?? '--:--:--'}
      </span>
    </div>
  )
}

export function Hero() {
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 400], [1, 0])

  return (
    <section data-x="Hero" className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden">
      {/* Interactive particle constellation */}
      <div
        aria-hidden="true"
        data-x="Constellation · canvas rAF"
        className="absolute inset-0 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_45%,black,transparent)]"
      >
        <Constellation />
      </div>

      {/* Soft accent glow behind the headline */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 h-[30rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,color-mix(in_oklch,var(--accent)_7%,transparent),transparent_70%)]"
      />

      {/* Bottom fade */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(180deg,transparent,var(--background))]" />

      {/* Giant outline index — editorial style */}
      <div
        aria-hidden="true"
        className="text-outline pointer-events-none absolute -right-6 top-1/2 hidden -translate-y-1/2 select-none font-mono text-[16rem] font-bold leading-none tracking-tighter lg:block"
      >
        01
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8"
        >
          <LiveStatus />
        </motion.div>

        <h1 data-x="ScrambleText · rAF decode" className="text-balance font-mono text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-[4.75rem]">
          <span className="block">
            <ScrambleText text="Создаю" delay={300} scrambleOnHover />{' '}
            <ScrambleText text="премиальные" delay={650} scrambleOnHover className="text-gradient-accent" />
          </span>
          <span className="block">
            <ScrambleText text="цифровые продукты." delay={1150} scrambleOnHover />
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="mt-8 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground"
        >
          Проектирую и разрабатываю сайты, приложения и сервисы полного цикла на Next.js,
          TypeScript и анимации — где каждая деталь продумана.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.85 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <Magnetic>
            <Link
              href="/projects"
              className="glow-accent group flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-medium text-accent-foreground transition-transform"
            >
              Смотреть проекты
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Magnetic>
          <Magnetic>
            <Link
              href="/contact"
              className="flex items-center gap-2 rounded-full border px-7 py-3.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              Связаться
            </Link>
          </Magnetic>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        style={{ opacity }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        aria-hidden="true"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground"
        >
          Листайте
          <ArrowDown className="size-3.5" />
        </motion.div>
      </motion.div>
    </section>
  )
}
