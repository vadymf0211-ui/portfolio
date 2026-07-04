'use client'

import { ThemeProvider } from 'next-themes'
import { ReactLenis } from 'lenis/react'
import { MotionConfig } from 'framer-motion'
import type { ReactNode } from 'react'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        <ReactLenis root options={{ lerp: 0.12, duration: 1.1 }}>
          {children}
        </ReactLenis>
      </MotionConfig>
    </ThemeProvider>
  )
}
