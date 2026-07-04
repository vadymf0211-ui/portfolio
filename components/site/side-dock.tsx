'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Home,
  FolderKanban,
  User,
  Sparkles,
  Mail,
  Moon,
  Sun,
  Send,
  Search,
  ChevronLeft,
  Magnet,
  Wrench,
} from 'lucide-react'
import { GithubIcon } from './github-icon'
import { useAnimatedTheme } from './use-animated-theme'
import { useGravity } from './gravity-mode'
import { siteConfig } from '@/lib/portfolio-data'

const SideDockContext = createContext<{ toggle: () => void; open: () => void }>({
  toggle: () => {},
  open: () => {},
})

export function useSideDock() {
  return useContext(SideDockContext)
}

const navItems = [
  { label: 'Главная', href: '/', icon: Home },
  { label: 'Проекты', href: '/projects', icon: FolderKanban },
  { label: 'Обо мне', href: '/about', icon: User },
  { label: 'Навыки', href: '/skills', icon: Sparkles },
  { label: 'Контакты', href: '/contact', icon: Mail },
]

export function SideDockProvider({ children }: { children: ReactNode }) {
  const [pinned, setPinned] = useState(false)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPinned((p) => !p)
      }
      if (e.key === 'Escape') setPinned(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const toggle = useCallback(() => setPinned((p) => !p), [])
  const open = useCallback(() => setPinned(true), [])
  const value = useMemo(() => ({ toggle, open }), [toggle, open])

  return (
    <SideDockContext.Provider value={value}>
      {children}
      <SideDock pinned={pinned} onClose={() => setPinned(false)} />
    </SideDockContext.Provider>
  )
}

function SideDock({ pinned, onClose }: { pinned: boolean; onClose: () => void }) {
  const pathname = usePathname()
  const { toggleTheme, resolvedTheme } = useAnimatedTheme()
  const gravity = useGravity()
  const [mounted, setMounted] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => setMounted(true), [])

  // The custom scrollbar owns the last ~10px of the viewport, so mouseenter
  // on the strip never fires at the very edge. Track the cursor globally and
  // open when it reaches the edge next to the collapsed strip.
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      // Cheap early exit first — avoid forcing layout on every mousemove
      if (e.clientX < window.innerWidth - 30) return
      const wrap = wrapRef.current
      if (!wrap) return
      const rect = wrap.getBoundingClientRect()
      if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
        setHovered(true)
      }
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])
  useEffect(() => {
    if (pinned) inputRef.current?.focus()
  }, [pinned])
  useEffect(() => {
    onClose()
    setHovered(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const expanded = pinned || hovered
  const q = query.trim().toLowerCase()

  const filteredNav = navItems.filter((i) => !q || i.label.toLowerCase().includes(q))
  const themeLabel = mounted && resolvedTheme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'
  const showTheme = !q || themeLabel.toLowerCase().includes(q) || 'тема'.includes(q)
  const connectItems = [
    { label: 'GitHub', href: siteConfig.github, icon: GithubIcon, external: true },
    { label: 'Telegram', href: siteConfig.telegram, icon: Send, external: true },
    { label: 'Написать на почту', href: `mailto:${siteConfig.email}`, icon: Mail, external: false },
  ].filter((i) => !q || i.label.toLowerCase().includes(q))

  const itemClass =
    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground'

  return (
    <div
      ref={wrapRef}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHovered(false)
      }}
      className="pointer-events-none fixed right-0 top-1/2 z-[90] hidden -translate-y-1/2 md:block"
    >
      {/* Hover is attached to the panel itself: mouse events follow the CSS
          transform, so when collapsed only the visible 1.75rem strip reacts. */}
      <motion.div
        initial={false}
        animate={{ x: expanded ? 0 : 'calc(100% - 1.75rem)' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="pointer-events-auto flex max-h-[80svh] items-stretch rounded-l-2xl border border-r-0 border-border/70 bg-popover/95 shadow-xl shadow-black/10 backdrop-blur-md"
      >
        {/* Handle strip */}
        <div className="flex w-7 shrink-0 items-center justify-center" aria-hidden="true">
          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="text-muted-foreground"
          >
            <ChevronLeft className="size-3.5" />
          </motion.div>
        </div>

        {/* Palette content */}
        <div className="flex w-72 flex-col gap-1 overflow-y-auto py-3 pr-3">
          <div className="mb-1 flex items-center gap-2 rounded-lg border bg-background px-3 py-2">
            <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Введите команду или ищите…"
              tabIndex={expanded ? 0 : -1}
              className="w-full bg-transparent font-mono text-xs outline-none placeholder:text-muted-foreground"
              aria-label="Поиск по командам"
            />
            <kbd className="shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              ⌘K
            </kbd>
          </div>

          {filteredNav.length > 0 && (
            <>
              <p className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Навигация
              </p>
              {filteredNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  tabIndex={expanded ? 0 : -1}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className={`${itemClass} ${pathname === item.href ? 'bg-secondary text-foreground' : ''}`}
                >
                  <item.icon className="size-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
            </>
          )}

          {showTheme && (
            <>
              <p className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Тема
              </p>
              <button type="button" onClick={(e) => toggleTheme(e)} tabIndex={expanded ? 0 : -1} className={itemClass}>
                {mounted && resolvedTheme === 'dark' ? (
                  <Sun className="size-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Moon className="size-4 shrink-0" aria-hidden="true" />
                )}
                {themeLabel}
              </button>
            </>
          )}

          {(!q || 'обрушить все починить гравитация'.includes(q)) && (
            <>
              <p className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Фишки
              </p>
              {gravity.active ? (
                <button
                  type="button"
                  onClick={gravity.restore}
                  disabled={gravity.busy}
                  tabIndex={expanded ? 0 : -1}
                  className={`${itemClass} disabled:opacity-60`}
                >
                  <Wrench className="size-4 shrink-0" aria-hidden="true" />
                  Починить
                </button>
              ) : (
                <button
                  type="button"
                  onClick={gravity.activate}
                  disabled={gravity.busy}
                  tabIndex={expanded ? 0 : -1}
                  className={`${itemClass} disabled:opacity-60`}
                >
                  <Magnet className="size-4 shrink-0" aria-hidden="true" />
                  Обрушить все
                </button>
              )}
            </>
          )}

          {connectItems.length > 0 && (
            <>
              <p className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Связь
              </p>
              {connectItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  tabIndex={expanded ? 0 : -1}
                  {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={itemClass}
                >
                  <item.icon className="size-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </a>
              ))}
            </>
          )}

          {filteredNav.length === 0 && !showTheme && connectItems.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">Ничего не найдено.</p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
