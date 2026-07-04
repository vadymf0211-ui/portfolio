'use client'

import { useEffect, useRef } from 'react'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
}

/**
 * Interactive particle constellation on a single canvas.
 * Perf-critical details:
 * - Colors are resolved ONCE to rgb triplets (no color-mix parsing per stroke)
 * - Alpha via globalAlpha, style strings are constant per frame
 * - rAF fully stops when the canvas is offscreen or the tab is hidden
 */
export function Constellation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    // 1.5x is visually indistinguishable for 1px dots/lines but renders
    // ~44% fewer pixels than 2x on retina displays
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let particles: Particle[] = []
    let raf = 0
    let running = false
    let visible = true
    const mouse = { x: -9999, y: -9999 }

    // Resolve CSS variables (possibly oklch) to plain "r,g,b" ONCE by letting
    // the canvas normalize them — infinitely cheaper than parsing color-mix
    // strings on every single stroke call.
    const resolveRgb = (cssColor: string): string => {
      ctx.fillStyle = '#000'
      ctx.fillStyle = cssColor
      const norm = ctx.fillStyle // canvas returns #rrggbb or rgba()
      if (norm.startsWith('#')) {
        const r = Number.parseInt(norm.slice(1, 3), 16)
        const g = Number.parseInt(norm.slice(3, 5), 16)
        const b = Number.parseInt(norm.slice(5, 7), 16)
        return `${r},${g},${b}`
      }
      const m = norm.match(/[\d.]+/g)
      return m ? `${m[0]},${m[1]},${m[2]}` : '128,128,128'
    }

    let fgRgb = '128,128,128'
    let accentRgb = '200,120,40'
    let fgFill = 'rgba(128,128,128,0.35)'
    const readColors = () => {
      const styles = getComputedStyle(document.documentElement)
      fgRgb = resolveRgb(styles.getPropertyValue('--foreground').trim())
      accentRgb = resolveRgb(styles.getPropertyValue('--accent').trim())
      fgFill = `rgba(${fgRgb},0.35)`
    }
    readColors()

    const observer = new MutationObserver(readColors)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Fewer particles: link pass is O(n²), so 64 vs 80 nodes means
      // ~36% fewer distance checks per frame with no visible difference
      const count = Math.min(64, Math.floor((width * height) / 22000))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.4 + 0.6,
      }))
    }

    // Cache the canvas rect — reading it per mousemove forces layout
    let canvasTop = 0
    let canvasLeft = 0
    const cacheRect = () => {
      const rect = canvas.getBoundingClientRect()
      canvasTop = rect.top
      canvasLeft = rect.left
    }
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX - canvasLeft
      mouse.y = e.clientY - canvasTop
    }
    const onLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }

    const LINK_DIST = 110
    const LINK_DIST2 = LINK_DIST * LINK_DIST
    const MOUSE_DIST = 180
    const MOUSE_DIST2 = MOUSE_DIST * MOUSE_DIST

    const step = () => {
      ctx.clearRect(0, 0, width, height)

      // Move + draw dots: constant fillStyle, one path per dot
      ctx.fillStyle = fgFill
      for (const p of particles) {
        const dxm = p.x - mouse.x
        const dym = p.y - mouse.y
        const dm2 = dxm * dxm + dym * dym
        if (dm2 < 8100) {
          const dm = Math.sqrt(dm2) || 1
          p.vx += (dxm / dm) * 0.06
          p.vy += (dym / dm) * 0.06
        }

        p.vx = Math.max(-0.6, Math.min(0.6, p.vx))
        p.vy = Math.max(-0.6, Math.min(0.6, p.vy))
        p.x += p.vx
        p.y += p.vy

        if (p.x < 0 || p.x > width) p.vx *= -1
        if (p.y < 0 || p.y > height) p.vy *= -1

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Links: constant strokeStyle, alpha via globalAlpha (no string building)
      ctx.lineWidth = 1
      ctx.strokeStyle = `rgb(${fgRgb})`
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 < LINK_DIST2) {
            ctx.globalAlpha = (1 - Math.sqrt(d2) / LINK_DIST) * 0.35
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      // Cursor links in a second pass so strokeStyle switches only once
      ctx.strokeStyle = `rgb(${accentRgb})`
      for (const a of particles) {
        const dxm = a.x - mouse.x
        const dym = a.y - mouse.y
        const dm2 = dxm * dxm + dym * dym
        if (dm2 < MOUSE_DIST2) {
          ctx.globalAlpha = (1 - Math.sqrt(dm2) / MOUSE_DIST) * 0.6
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(mouse.x, mouse.y)
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1

      raf = requestAnimationFrame(step)
    }

    const start = () => {
      if (running) return
      running = true
      raf = requestAnimationFrame(step)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }
    const sync = () => {
      if (visible && !document.hidden) start()
      else stop()
    }

    // Stop rendering entirely when the hero is scrolled out of view
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        sync()
      },
      { threshold: 0.01 },
    )
    io.observe(canvas)

    resize()
    cacheRect()
    // Refresh the cached rect only on layout-changing events, not per move
    let scrollRaf = 0
    const onScroll = () => {
      if (scrollRaf) return
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0
        cacheRect()
      })
    }
    const onResize = () => {
      resize()
      cacheRect()
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('visibilitychange', sync)

    return () => {
      stop()
      cancelAnimationFrame(scrollRaf)
      io.disconnect()
      observer.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
}
