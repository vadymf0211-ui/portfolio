'use client'

import { motion } from 'framer-motion'

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-16 pt-20 md:pb-24 md:pt-28">
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground"
      >
        <span className="inline-block size-1.5 rounded-full bg-accent" aria-hidden="true" />
        {eyebrow}
      </motion.p>
      <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
        <span className="block overflow-hidden">
          <motion.span
            className="block"
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.21, 0.47, 0.32, 0.98] }}
          >
            {title}
          </motion.span>
        </span>
      </h1>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35 }}
        className="mt-6 max-w-xl text-pretty leading-relaxed text-muted-foreground"
      >
        {description}
      </motion.p>
    </div>
  )
}
