import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { Providers } from '@/components/site/providers'
import { SiteNav } from '@/components/site/nav'
import { SiteFooter } from '@/components/site/footer'
import { ScrollProgress } from '@/components/site/scroll-progress'
import { CustomCursor } from '@/components/site/custom-cursor'
import { SideDockProvider } from '@/components/site/side-dock'
import { SoundEffects } from '@/components/site/sound-effects'
import { ConsoleSignature } from '@/components/site/console-signature'
import { EasterEgg } from '@/components/site/easter-egg'
import { GravityProvider } from '@/components/site/gravity-mode'
import './globals.css'

const _interSans = Inter({ subsets: ['latin', 'cyrillic'] })
const _jetbrainsMono = JetBrains_Mono({ subsets: ['latin', 'cyrillic'] })

export const metadata: Metadata = {
  title: {
    default: 'jyza.dev — Fullstack-разработчик',
    template: '%s — jyza.dev',
  },
  description:
    'Fullstack-разработчик, создающий премиальные цифровые продукты — сайты, приложения и сервисы на Next.js, React, TypeScript и Supabase.',
  generator: 'v0.app',
  keywords: ['Fullstack-разработчик', 'Next.js', 'React', 'TypeScript', 'Портфолио'],
  // Favicon: app/icon.png and app/apple-icon.png are auto-detected by Next.js
}

export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#121316' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru" className="bg-background" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only z-[100] rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4"
        >
          Перейти к основному содержимому
        </a>
        <Providers>
          <GravityProvider>
            <SideDockProvider>
              <ScrollProgress />
              <CustomCursor />
              <SoundEffects />
              <ConsoleSignature />
              <EasterEgg />
              <div aria-hidden="true" className="noise-overlay" />
              <SiteNav />
              <main id="main-content" className="min-h-screen pt-16">
                {children}
              </main>
              <SiteFooter />
            </SideDockProvider>
          </GravityProvider>
        </Providers>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
