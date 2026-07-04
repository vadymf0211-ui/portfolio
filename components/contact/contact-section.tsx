'use client'

import { useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Mail, ArrowUpRight, Check, Loader2 } from 'lucide-react'
import { GithubIcon } from '@/components/site/github-icon'
import { siteConfig } from '@/lib/portfolio-data'
import { Reveal } from '@/components/site/reveal'
import { Magnetic } from '@/components/site/magnetic'
import { sendMessage } from '@/app/actions/send-message'

const channels = [
  { label: 'GitHub', value: 'github.com/vadymf0211-ui', href: siteConfig.github, icon: GithubIcon },
  { label: 'Telegram', value: '@J_yza', href: siteConfig.telegram, icon: Send },
  { label: 'Email', value: siteConfig.email, href: `mailto:${siteConfig.email}`, icon: Mail },
]

export function ContactSection() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending' || status === 'sent') return
    const form = e.currentTarget
    setStatus('sending')
    setErrorMsg('')
    try {
      const result = await sendMessage(new FormData(form))
      if (result.ok) {
        setStatus('sent')
        form.reset()
      } else {
        setStatus('error')
        setErrorMsg(result.error)
      }
    } catch {
      setStatus('error')
      setErrorMsg('Не удалось отправить сообщение, попробуйте позже')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 md:pb-32">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        {/* Channels */}
        <div className="flex flex-col gap-4">
          <Reveal>
            <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Каналы связи
            </h2>
          </Reveal>
          <ul className="flex flex-col gap-3">
            {channels.map((channel, i) => (
              <Reveal as="li" key={channel.label} delay={i * 0.08}>
                <a
                  href={channel.href}
                  target={channel.href.startsWith('http') ? '_blank' : undefined}
                  rel={channel.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="group flex items-center justify-between rounded-xl border bg-card p-5 transition-colors hover:border-foreground/20"
                >
                  <span className="flex items-center gap-4">
                    <span className="flex size-10 items-center justify-center rounded-full border text-muted-foreground transition-colors group-hover:text-accent">
                      <channel.icon className="size-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-medium">{channel.label}</span>
                      <span className="block font-mono text-xs text-muted-foreground">{channel.value}</span>
                    </span>
                  </span>
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </Reveal>
            ))}
          </ul>

          <Reveal delay={0.3}>
            <p className="mt-4 text-pretty text-sm leading-relaxed text-muted-foreground">
              Сейчас беру избранные фриланс-проекты. Если у вас на уме что-то премиальное —
              обычно отвечаю в течение дня.
            </p>
          </Reveal>
        </div>

        {/* Form */}
        <Reveal delay={0.1}>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 rounded-xl border bg-card p-8"
            aria-label="Форма обратной связи"
          >
            <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Написать сообщение
            </h2>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Имя
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Иван Иванов"
                  className="rounded-md border bg-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  spellCheck={false}
                  placeholder="you@example.com"
                  className="rounded-md border bg-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="message" className="text-sm font-medium">
                Сообщение
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={6}
                placeholder="Расскажите о вашем проекте…"
                className="resize-none rounded-md border bg-background px-4 py-3 text-sm leading-relaxed outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/40"
              />
            </div>

            <Magnetic strength={0.2}>
              <button
                type="submit"
                disabled={status === 'sending' || status === 'sent'}
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground disabled:opacity-90 sm:w-auto"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {(status === 'idle' || status === 'error') && (
                    <motion.span
                      key="idle"
                      className="flex items-center gap-2"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      Отправить сообщение
                      <Send className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </motion.span>
                  )}
                  {status === 'sending' && (
                    <motion.span
                      key="sending"
                      className="flex items-center gap-2"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      Отправка…
                    </motion.span>
                  )}
                  {status === 'sent' && (
                    <motion.span
                      key="sent"
                      className="flex items-center gap-2"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Check className="size-4" aria-hidden="true" />
                      Сообщение отправлено
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </Magnetic>

            {status === 'error' && errorMsg && (
              <p className="text-sm text-destructive" role="alert">
                {errorMsg}
              </p>
            )}

            <p aria-live="polite" className="sr-only">
              {status === 'sent' ? 'Ваше сообщение отправлено.' : ''}
            </p>
          </form>
        </Reveal>
      </div>
    </div>
  )
}
