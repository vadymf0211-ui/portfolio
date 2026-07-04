'use client'

import { motion } from 'framer-motion'
import { skillGroups } from '@/lib/portfolio-data'
import { Reveal } from '@/components/site/reveal'

export function SkillsGrid() {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 md:pb-32">
      <div className="grid gap-6 md:grid-cols-2">
        {skillGroups.map((group, groupIndex) => (
          <Reveal key={group.title} delay={groupIndex * 0.08}>
            <section
              aria-labelledby={`skills-${group.id}`}
              className="group flex h-full flex-col gap-6 rounded-xl border bg-card p-8 transition-colors hover:border-foreground/20"
            >
              <div className="flex items-center justify-between">
                <h2 id={`skills-${group.id}`} className="text-xl font-medium tracking-tight">
                  {group.title}
                </h2>
                <span className="font-mono text-xs text-accent">{group.id}</span>
              </div>

              <ul className="flex flex-wrap gap-2.5">
                {group.skills.map((skill, skillIndex) => (
                  <motion.li
                    key={skill}
                    initial={{ opacity: 0, scale: 0.9, y: 8 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{
                      duration: 0.4,
                      delay: groupIndex * 0.05 + skillIndex * 0.05,
                      ease: [0.21, 0.47, 0.32, 0.98],
                    }}
                    whileHover={{ y: -3 }}
                    className="rounded-full border bg-background px-4 py-2 text-sm transition-colors hover:border-accent/60"
                  >
                    {skill}
                  </motion.li>
                ))}
              </ul>

              <div className="mt-auto pt-2" aria-hidden="true">
                <motion.div
                  className="h-px origin-left bg-accent/50"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.3 + groupIndex * 0.1, ease: [0.21, 0.47, 0.32, 0.98] }}
                />
              </div>
            </section>
          </Reveal>
        ))}
      </div>

      {/* Marquee-style statement */}
      <Reveal className="mt-20">
        <p className="text-balance text-center text-2xl font-medium leading-snug tracking-tight text-muted-foreground sm:text-3xl">
          Инструменты меняются. <span className="text-foreground">Стандарт — нет.</span>
        </p>
      </Reveal>
    </div>
  )
}
