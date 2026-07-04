'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CountUp } from '@/components/site/count-up'
import { Reveal } from '@/components/site/reveal'
import { Magnetic } from '@/components/site/magnetic'

const stats = [
  { value: 4, suffix: '+', label: 'Года опыта' },
  { value: 20, suffix: '+', label: 'Проектов выпущено' },
  { value: 100, suffix: '', label: 'Целевой балл Lighthouse' },
  { value: 1, suffix: '', label: 'Одержимость: детали' },
]

export function StatsCta() {
  return (
    <>
      <section data-x="StatsCta · CountUp on scroll" className="border-t">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden px-6 py-20 md:grid-cols-4 md:py-24">
          {stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08} className="flex flex-col gap-2 p-6">
              <span className="text-4xl font-semibold tracking-tight md:text-5xl">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {stat.label}
              </span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative border-t">
        <div
          aria-hidden="true"
          className="text-outline pointer-events-none absolute -right-4 bottom-10 hidden select-none font-mono text-[11rem] font-bold leading-none tracking-tighter lg:block"
        >
          03
        </div>
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-6 py-24 md:py-32">
          <Reveal>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
              <span className="text-accent">03 /</span> Следующий шаг
            </p>
            <h2 className="max-w-2xl text-balance font-mono text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Есть проект, который заслуживает быть премиальным?
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <Magnetic>
              <Link
                href="/contact"
                className="group flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground"
              >
                Обсудить проект
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </Magnetic>
          </Reveal>
        </div>
      </section>
    </>
  )
}
