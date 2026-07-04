import Link from 'next/link'
import { Send, Mail, ArrowUpRight } from 'lucide-react'
import { GithubIcon } from './github-icon'
import { siteConfig } from '@/lib/portfolio-data'

export function SiteFooter() {
  return (
    <footer data-x="SiteFooter" className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <p className="font-mono text-sm text-foreground">
            <span className="text-accent">/</span> jyza.dev
          </p>
          <p className="text-sm text-muted-foreground">
            Fullstack-разработчик — премиальные цифровые продукты.
          </p>
        </div>

        <div className="flex flex-col gap-6 md:flex-row md:items-end md:gap-12">
          <nav aria-label="Навигация в подвале">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <li><Link href="/projects" className="transition-colors hover:text-foreground">Проекты</Link></li>
              <li><Link href="/about" className="transition-colors hover:text-foreground">Обо мне</Link></li>
              <li><Link href="/skills" className="transition-colors hover:text-foreground">Навыки</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-foreground">Контакты</Link></li>
            </ul>
          </nav>
          <ul className="flex gap-4">
            <li>
              <a
                href={siteConfig.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:text-foreground"
              >
                <GithubIcon className="size-4" />
                <span className="sr-only">GitHub</span>
              </a>
            </li>
            <li>
              <a
                href={siteConfig.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:text-foreground"
              >
                <Send className="size-4" aria-hidden="true" />
                <span className="sr-only">Telegram</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                className="flex size-9 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:text-foreground"
              >
                <Mail className="size-4" aria-hidden="true" />
                <span className="sr-only">Email</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 font-mono text-xs text-muted-foreground">
          <p>© 2026 jyza.dev. Все права защищены.</p>
          <p className="flex items-center gap-1">
            Сделано на Next.js
            <ArrowUpRight className="size-3" aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  )
}
