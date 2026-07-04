'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

/**
 * Gravity mode: snapshots the visible page elements, replaces them with
 * physics-driven clones (matter.js), lets the visitor grab and throw them,
 * then reassembles everything back into place with a FLIP-style animation.
 * Exposed via context so any UI (e.g. the side dock) can trigger it.
 */

type ClonePair = {
  el: HTMLElement
  body: import('matter-js').Body
  rect: DOMRect
  original: HTMLElement
  /** Horizontal shift of the (possibly tightened) clone rect vs the original box */
  offsetX: number
  /** Big elements shrink while falling so the pile physically fits the viewport */
  scale: number
}

const GravityContext = createContext<{
  active: boolean
  busy: boolean
  activate: () => void
  restore: () => void
}>({ active: false, busy: false, activate: () => {}, restore: () => {} })

export function useGravity() {
  return useContext(GravityContext)
}

const PICK_SELECTOR = [
  'header nav a',
  'header button',
  // Coherent chunks first: article columns fall as single solid pieces,
  // so no stray list/divider is left floating in place
  'main article > div',
  // Card-like containers on every page (matched before their inner text)
  'main .card-rich',
  'main [class*="rounded-xl"]',
  'main [class*="rounded-2xl"]',
  'main form',
  // Loose text and controls
  'main h1',
  'main h2',
  'main h3',
  'main p',
  'main ul',
  'main a',
  'main button',
].join(', ')

function pickElements(): HTMLElement[] {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(PICK_SELECTOR))
  const inView = nodes.filter((el) => {
    const r = el.getBoundingClientRect()
    return (
      r.width > 8 &&
      r.height > 8 &&
      r.width < window.innerWidth * 0.85 &&
      r.height < window.innerHeight * 0.75 &&
      r.bottom > 0 &&
      r.top < window.innerHeight &&
      r.left < window.innerWidth &&
      r.right > 0
    )
  })
  // Drop elements whose ancestor is already picked (e.g. links inside cards)
  return inView.filter((el) => !inView.some((other) => other !== el && other.contains(el)))
}

export function GravityProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false)
  const [busy, setBusy] = useState(false)
  const cleanupRef = useRef<(() => void) | null>(null)
  const stopPhysicsRef = useRef<(() => void) | null>(null)
  const pairsRef = useRef<ClonePair[]>([])

  const restore = useCallback(() => {
    const pairs = pairsRef.current
    if (!pairs.length) {
      cleanupRef.current?.()
      setActive(false)
      return
    }
    setBusy(true)
    // Stop the physics sync FIRST — otherwise the rAF loop overwrites
    // transforms every frame and the return animation never plays.
    stopPhysicsRef.current?.()

    // FLIP: each clone flies home with a spring-like ease and settles upright.
    // Targets are re-measured NOW (hidden originals still occupy layout), so
    // the animation stays correct even if the viewport shifted somehow.
    // offsetX accounts for tightened text hitboxes (clone rect ≠ original rect).
    pairs.forEach(({ el, original, rect, offsetX }, i) => {
      const current = original.getBoundingClientRect()
      const x = current.width > 0 ? current.left + offsetX : rect.left
      const y = current.height > 0 ? current.top : rect.top
      const delay = i * 22
      el.style.transition = `transform 0.8s cubic-bezier(0.34, 1.4, 0.44, 1) ${delay}ms, opacity 0.3s ease ${delay}ms`
      el.style.transform = `translate(${x}px, ${y}px) rotate(0deg) scale(1)`
    })
    const total = 850 + pairs.length * 22
    window.setTimeout(() => {
      cleanupRef.current?.()
      setActive(false)
      setBusy(false)
    }, total)
  }, [])

  const activate = useCallback(async () => {
    if (active || busy) return
    setBusy(true)
    const Matter = await import('matter-js')
    const els = pickElements()
    if (!els.length) {
      setBusy(false)
      return
    }

    const overlay = document.createElement('div')
    overlay.style.cssText = 'position:fixed;inset:0;z-index:80;cursor:grab;'
    overlay.setAttribute('aria-hidden', 'true')
    document.body.appendChild(overlay)

    // Free up the frame budget for physics: hidden canvases leave the
    // IntersectionObserver, which stops their own rAF loops entirely
    document.querySelectorAll<HTMLElement>('main canvas').forEach((c) => {
      c.style.display = 'none'
    })
    const resumeCanvases = () => {
      document.querySelectorAll<HTMLElement>('main canvas').forEach((c) => {
        c.style.removeProperty('display')
      })
    }

    // Bulletproof scroll lock, held from the collapse until the repair
    // animation fully finishes (released in cleanup, which runs AFTER the
    // FLIP flight). Fixing <body> at the current offset collapses the
    // document to viewport height — there is physically nothing to scroll:
    // no wheel, no keys, no scrollbar drag, no touch, no programmatic jump.
    // Applied BEFORE any rects are measured below, so clones, hidden
    // originals, and repair targets all share one layout. The -lockY top
    // offset keeps the visual position identical to the scrolled state.
    const bodyEl = document.body
    const lockX = window.scrollX
    const lockY = window.scrollY
    const prevBodyCss = bodyEl.style.cssText
    bodyEl.style.cssText += `;position:fixed;top:${-lockY}px;left:${-lockX}px;right:0;width:100%;overflow:hidden;`
    // Belt and suspenders for edge cases (e.g. nested scrollable areas)
    const preventDefault = (e: Event) => e.preventDefault()
    const blockScrollKeys = (e: KeyboardEvent) => {
      if ([' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) {
        e.preventDefault()
      }
    }
    window.addEventListener('wheel', preventDefault, { passive: false })
    window.addEventListener('touchmove', preventDefault, { passive: false })
    window.addEventListener('keydown', blockScrollKeys)
    const unlockScroll = () => {
      bodyEl.style.cssText = prevBodyCss
      window.removeEventListener('wheel', preventDefault)
      window.removeEventListener('touchmove', preventDefault)
      window.removeEventListener('keydown', blockScrollKeys)
      window.scrollTo(lockX, lockY)
    }

    const engine = Matter.Engine.create()
    engine.gravity.y = 1.1
    // Heavy stacks of large boxes need more solver passes to avoid sinking
    engine.positionIterations = 12
    engine.velocityIterations = 8

    const w = window.innerWidth
    const h = window.innerHeight
    const wallOpts = { isStatic: true, restitution: 0.4 }
    const walls = [
      Matter.Bodies.rectangle(w / 2, h + 60, w * 2, 120, wallOpts), // floor
      Matter.Bodies.rectangle(-60, h / 2, 120, h * 4, wallOpts),
      Matter.Bodies.rectangle(w + 60, h / 2, 120, h * 4, wallOpts),
      Matter.Bodies.rectangle(w / 2, -h - 60, w * 2, 120, wallOpts), // ceiling, high above
    ]
    Matter.Composite.add(engine.world, walls)

    const pairs: ClonePair[] = els.map((original) => {
      const fullRect = original.getBoundingClientRect()
      let rect = fullRect
      // Text blocks are often full-width while their content is short —
      // shrink the hitbox to the actual rendered content bounds.
      const isContainer = original.matches('div, ul, form, .card-rich, [class*="rounded-xl"], [class*="rounded-2xl"]')
      if (!isContainer) {
        try {
          const range = document.createRange()
          range.selectNodeContents(original)
          const tight = range.getBoundingClientRect()
          if (tight.width > 8 && tight.height > 8 && tight.width < rect.width * 0.92) {
            rect = new DOMRect(tight.left - 4, rect.top, tight.width + 8, rect.height)
          }
        } catch {
          // keep the original rect
        }
      }
      const offsetX = rect.left - fullRect.left
      // Shrink oversized pieces so the resulting pile can actually fit on
      // the floor without bodies being forced through each other.
      const scale = Math.min(1, (w * 0.38) / rect.width, (h * 0.42) / rect.height)
      const bw = rect.width * scale
      const bh = rect.height * scale
      const el = original.cloneNode(true) as HTMLElement
      el.style.cssText = `position:fixed;left:0;top:0;margin:0;width:${rect.width}px;height:${rect.height}px;transform:translate(${rect.left}px,${rect.top}px);will-change:transform;pointer-events:none;`
      overlay.appendChild(el)
      // Inline style survives React re-renders (classList could be overwritten)
      original.style.setProperty('visibility', 'hidden', 'important')
      const body = Matter.Bodies.rectangle(rect.left + rect.width / 2, rect.top + rect.height / 2, bw, bh, {
        restitution: 0.3,
        friction: 0.32,
        frictionAir: 0.014,
        angle: (Math.random() - 0.5) * 0.08,
      })
      // A tiny initial impulse so the collapse feels organic
      Matter.Body.setVelocity(body, { x: (Math.random() - 0.5) * 3, y: Math.random() * -2 })
      return { el, body, rect, original, offsetX, scale }
    })
    Matter.Composite.add(
      engine.world,
      pairs.map((p) => p.body),
    )

    // Grab & throw with the cursor
    const mouse = Matter.Mouse.create(overlay)
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.15, damping: 0.08, render: { visible: false } },
    })
    Matter.Composite.add(engine.world, mouseConstraint)

    const runner = Matter.Runner.create()
    Matter.Runner.run(runner, engine)

    let raf = 0
    const sync = () => {
      for (const { el, body, rect, scale } of pairs) {
        // scale() is around the element center (default origin), matching the body center
        el.style.transform = `translate(${body.position.x - rect.width / 2}px, ${body.position.y - rect.height / 2}px) rotate(${body.angle}rad)${scale < 1 ? ` scale(${scale})` : ''}`
      }
      raf = requestAnimationFrame(sync)
    }
    raf = requestAnimationFrame(sync)

    stopPhysicsRef.current = () => {
      cancelAnimationFrame(raf)
      Matter.Runner.stop(runner)
      stopPhysicsRef.current = null
    }

    pairsRef.current = pairs
    cleanupRef.current = () => {
      stopPhysicsRef.current?.()
      Matter.Engine.clear(engine)
      overlay.remove()
      pairs.forEach(({ original }) => original.style.removeProperty('visibility'))
      resumeCanvases()
      unlockScroll()
      pairsRef.current = []
      cleanupRef.current = null
    }

    setActive(true)
    setBusy(false)
  }, [active, busy])

  // Esc restores the page
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') restore()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, restore])

  // Safety cleanup on unmount
  useEffect(() => () => cleanupRef.current?.(), [])

  const value = useMemo(() => ({ active, busy, activate, restore }), [active, busy, activate, restore])

  return <GravityContext.Provider value={value}>{children}</GravityContext.Provider>
}
