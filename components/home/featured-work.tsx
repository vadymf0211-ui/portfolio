'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '@/lib/portfolio-data'
import { Reveal } from '@/components/site/reveal'
import { TiltCard } from '@/components/site/tilt-card'

export function FeaturedWork() {
  return (
    <section data-x="FeaturedWork" className="relative border-t">
      <div
        aria-hidden="true"
        className="text-outline pointer-events-none absolute -left-4 top-16 hidden select-none font-mono text-[11rem] font-bold leading-none tracking-tighter lg:block"
      >
        02
      </div>
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <Reveal className="mb-14 flex items-end justify-between">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
              <span className="text-accent">02 /</span> Избранные работы
            </p>
            <h2 className="text-balance font-mono text-3xl font-bold tracking-tight sm:text-4xl">
              Проекты, собранные как продукты.
            </h2>
          </div>
          <Link
            href="/projects"
            className="group hidden items-center gap-1.5 font-mono text-sm text-muted-foreground transition-colors hover:text-foreground md:flex"
          >
            Все проекты
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((project, i) => (
            <Reveal key={project.slug} delay={i * 0.08}>
              <TiltCard>
                <Link
                  href="/projects"
                  data-x="TiltCard · spring physics"
                  className="card-rich group block overflow-hidden rounded-xl transition-shadow hover:shadow-[0_0_36px_color-mix(in_oklch,var(--accent)_16%,transparent)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <motion.div
                      className="h-full w-full"
                      whileHover={{ scale: 1.04 }}
                      transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
                    >
                      <Image
                        src={project.image || "/placeholder.svg"}
                        alt={`${project.title} — ${project.subtitle}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </motion.div>
                  </div>
                  <div className="flex items-start justify-between gap-4 p-6">
                    <div>
                      <h3 className="font-medium">{project.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{project.subtitle}</p>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">{project.index}</span>
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 md:hidden">
          <Link
            href="/projects"
            className="group flex items-center gap-1.5 font-mono text-sm text-muted-foreground"
          >
            Все проекты
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
