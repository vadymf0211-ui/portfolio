'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, FileText, Check } from 'lucide-react'
import { GithubIcon } from '@/components/site/github-icon'
import { projects } from '@/lib/portfolio-data'
import { Reveal } from '@/components/site/reveal'

const filters = ['All', 'Website', 'Application'] as const
const filterLabels: Record<(typeof filters)[number], string> = {
  All: 'Все',
  Website: 'Сайты',
  Application: 'Приложения',
}
const categoryLabels: Record<'Website' | 'Application', string> = {
  Website: 'Сайт',
  Application: 'Приложение',
}

export function ProjectShowcase() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const visible = projects.filter((p) => filter === 'All' || p.category === filter)

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 md:pb-32">
      {/* Filter */}
      <Reveal className="mb-16">
        <div role="group" aria-label="Фильтр проектов" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`relative rounded-full px-5 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
                filter === f ? 'text-primary-foreground' : 'border text-muted-foreground hover:text-foreground'
              }`}
            >
              {filter === f && (
                <motion.span
                  layoutId="filter-active"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative">{filterLabels[f]}</span>
            </button>
          ))}
        </div>
      </Reveal>

      <div className="flex flex-col gap-24 md:gap-32">
        <AnimatePresence mode="popLayout">
          {visible.map((project, i) => (
            <motion.article
              key={project.slug}
              layout
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
              className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-14 ${
                i % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''
              }`}
            >
              {/* Preview */}
              <motion.a
                href={project.links.demo !== '#' ? project.links.demo : undefined}
                target={project.links.demo !== '#' ? '_blank' : undefined}
                rel={project.links.demo !== '#' ? 'noopener noreferrer' : undefined}
                aria-label={project.links.demo !== '#' ? `Открыть демо: ${project.title}` : undefined}
                className="group relative block overflow-hidden rounded-xl border transition-colors duration-500 hover:border-accent/60"
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={project.image || "/placeholder.svg"}
                    alt={`${project.title} — ${project.subtitle}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                </div>
                {/* Dark gradient wash */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/70 via-background/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
                {/* Sweeping light streak */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-foreground/10 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:left-full group-hover:opacity-100"
                />
                {/* Bottom info bar sliding up */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between px-5 py-4 transition-transform duration-500 ease-out group-hover:translate-y-0"
                >
                  <span className="font-mono text-xs uppercase tracking-widest text-foreground">
                    {project.title}
                  </span>
                  {project.links.demo !== '#' && (
                    <span className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground">
                      Смотреть
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  )}
                </div>
                {/* Corner index badge */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-4 scale-75 rounded-full border border-accent/50 bg-background/80 px-3 py-1 font-mono text-xs text-accent opacity-0 backdrop-blur-sm transition-all duration-500 group-hover:scale-100 group-hover:opacity-100"
                >
                  {project.index}
                </span>
              </motion.a>

              {/* Details */}
              <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-sm text-accent">{project.index}</span>
                  <span className="h-px flex-1 bg-border" aria-hidden="true" />
                  <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                    {categoryLabels[project.category]}
                  </span>
                </div>

                <div>
                  <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{project.title}</h2>
                  <p className="mt-1.5 text-muted-foreground">{project.subtitle}</p>
                </div>

                <p className="text-pretty leading-relaxed text-muted-foreground">{project.description}</p>

                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <ul className="flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border px-3 py-1 font-mono text-xs text-muted-foreground"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-3 pt-2">
                  {project.links.demo !== '#' && (
                    <a
                      href={project.links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
                    >
                      Демо
                      <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                    </a>
                  )}
                  {project.links.github !== '#' && (
                    <a
                      href={project.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
                    >
                      <GithubIcon className="size-4" />
                      GitHub
                    </a>
                  )}
                  {project.links.caseStudy !== '#' && (
                    <a
                      href={project.links.caseStudy}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
                    >
                      <FileText className="size-4" aria-hidden="true" />
                      Кейс
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
