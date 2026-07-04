'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue } from 'framer-motion'

/* ------------------------------------------------------------------ */
/* Shared Web Audio: tiny mechanical sounds for the gadgets            */
/* ------------------------------------------------------------------ */

let sharedCtx: AudioContext | null = null

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  if (!sharedCtx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    sharedCtx = new Ctor()
  }
  if (sharedCtx.state === 'suspended') sharedCtx.resume()
  return sharedCtx
}

/** Short ratchet click — one gear tooth passing a pawl. */
function playRatchet(pitch = 1) {
  const ctx = getAudioCtx()
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  osc.type = 'square'
  osc.frequency.setValueAtTime(2200 * pitch, t)
  osc.frequency.exponentialRampToValueAtTime(900 * pitch, t + 0.012)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(0.016, t + 0.001)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.03)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.035)
}

/** Chunky metallic clunk — toggle switch. */
function playClunk(up: boolean) {
  const ctx = getAudioCtx()
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  osc.type = 'triangle'
  const base = up ? 340 : 240
  osc.frequency.setValueAtTime(base, t)
  osc.frequency.exponentialRampToValueAtTime(base * 0.45, t + 0.06)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(0.06, t + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.12)
}

/** Feather tick — knob/fader detent. */
function playTick(pitch = 1) {
  const ctx = getAudioCtx()
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(1400 * pitch, t)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(0.02, t + 0.001)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.025)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.03)
}

/* ------------------------------------------------------------------ */
/* Gear: machined wheel with tapered teeth, rim, spokes and hub        */
/* ------------------------------------------------------------------ */

function GearShape({ teeth = 12, spokes = 5 }: { teeth?: number; spokes?: number }) {
  // Tapered trapezoid teeth around a rim, cut-out windows between spokes
  const toothAngles = Array.from({ length: teeth }, (_, i) => (i / teeth) * 360)
  const spokeAngles = Array.from({ length: spokes }, (_, i) => (i / spokes) * 360)
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
      {/* Teeth: tapered trapezoids (narrow tip, wide base) */}
      {toothAngles.map((angle) => (
        <path
          key={angle}
          d="M 46.5 14 L 47.8 4.5 Q 50 3 52.2 4.5 L 53.5 14 Z"
          fill="currentColor"
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      {/* Outer rim (ring) */}
      <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="9" />
      {/* Spokes connecting rim to hub */}
      {spokeAngles.map((angle) => (
        <rect
          key={angle}
          x="47"
          y="16"
          width="6"
          height="30"
          rx="3"
          fill="currentColor"
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      {/* Hub with keyway hole */}
      <circle cx="50" cy="50" r="13" fill="currentColor" />
      <circle cx="50" cy="50" r="5.5" fill="var(--background)" />
      <rect x="48.75" y="42" width="2.5" height="5" fill="var(--background)" />
    </svg>
  )
}

function SpinGear({
  size,
  teeth,
  spokes,
  baseSpeed,
  className,
}: {
  size: number
  teeth?: number
  spokes?: number
  baseSpeed: number
  className?: string
}) {
  const rotate = useMotionValue(0)
  const velocity = useRef(0)
  const dragging = useRef(false)
  const lastAngle = useRef(0)
  const soundAccum = useRef(0)
  const ref = useRef<HTMLDivElement>(null)
  const toothStep = 360 / (teeth ?? 12)

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const delta = (baseSpeed + velocity.current) * dt
      rotate.set(rotate.get() + delta)
      // Ratchet clicks while user-imparted spin is strong
      if (Math.abs(velocity.current) > 40) {
        soundAccum.current += Math.abs(delta)
        if (soundAccum.current >= toothStep) {
          soundAccum.current = 0
          playRatchet(1 + (Math.abs(velocity.current) / 2000))
        }
      }
      velocity.current *= 1 - Math.min(dt * 2.2, 1)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [rotate, baseSpeed, toothStep])

  const angleFromEvent = (e: React.PointerEvent) => {
    const rect = ref.current!.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    return (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI
  }

  return (
    <motion.div
      ref={ref}
      role="presentation"
      className={`cursor-grab touch-none select-none active:cursor-grabbing ${className ?? ''}`}
      style={{ rotate, width: size, height: size }}
      onPointerDown={(e) => {
        dragging.current = true
        lastAngle.current = angleFromEvent(e)
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return
        const a = angleFromEvent(e)
        let delta = a - lastAngle.current
        if (delta > 180) delta -= 360
        if (delta < -180) delta += 360
        lastAngle.current = a
        rotate.set(rotate.get() + delta)
        velocity.current = delta * 18
        // Tooth-by-tooth ratchet while dragging
        soundAccum.current += Math.abs(delta)
        if (soundAccum.current >= toothStep) {
          soundAccum.current = 0
          playRatchet()
        }
      }}
      onPointerUp={() => {
        dragging.current = false
      }}
      onDoubleClick={() => {
        velocity.current += 720
      }}
    >
      <GearShape teeth={teeth} spokes={spokes} />
    </motion.div>
  )
}

/* --------------------------------------------------- */
/* Knob: a dial you can drag around; ticks show value  */
/* --------------------------------------------------- */

function Knob({ className }: { className?: string }) {
  const [angle, setAngle] = useState(-120)
  const dragging = useRef(false)
  const lastDetent = useRef(-5)
  const ref = useRef<HTMLDivElement>(null)

  const setFromEvent = (clientX: number, clientY: number) => {
    const rect = ref.current!.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const a = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90
    const norm = a > 180 ? a - 360 : a
    const clamped = Math.max(-135, Math.min(135, norm))
    setAngle(clamped)
    // Detent tick every 27° (matches the tick marks)
    const detent = Math.round(clamped / 27)
    if (detent !== lastDetent.current) {
      lastDetent.current = detent
      playTick(1 + detent * 0.04)
    }
  }

  return (
    <div className={`flex flex-col items-center gap-2 ${className ?? ''}`}>
      <div
        ref={ref}
        role="presentation"
        className="relative size-16 cursor-grab touch-none select-none rounded-full border border-current active:cursor-grabbing"
        onPointerDown={(e) => {
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          setFromEvent(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => dragging.current && setFromEvent(e.clientX, e.clientY)}
        onPointerUp={() => {
          dragging.current = false
        }}
      >
        {/* tick marks */}
        {Array.from({ length: 11 }, (_, i) => -135 + i * 27).map((t) => (
          <span
            key={t}
            className="absolute left-1/2 top-1/2 h-7 w-px origin-top bg-current opacity-30"
            style={{ transform: `translate(-50%, 0) rotate(${t + 180}deg) translateY(24px)` }}
            aria-hidden="true"
          />
        ))}
        {/* pointer needle */}
        <div className="absolute inset-1.5 rounded-full bg-current/10" style={{ transform: `rotate(${angle}deg)` }}>
          <span className="absolute left-1/2 top-0.5 h-3 w-0.5 -translate-x-1/2 rounded-full bg-current" />
        </div>
      </div>
      <span className="font-mono text-[10px] uppercase tracking-widest opacity-60">
        {Math.round(((angle + 135) / 270) * 100)}%
      </span>
    </div>
  )
}

/* ----------------------------- */
/* Toggle: a chunky flip switch  */
/* ----------------------------- */

function FlipSwitch({ className }: { className?: string }) {
  const [on, setOn] = useState(true)
  return (
    <div className={`flex flex-col items-center gap-2 ${className ?? ''}`}>
      <button
        type="button"
        aria-label={on ? 'Выключить декоративный тумблер' : 'Включить декоративный тумблер'}
        onClick={() => {
          playClunk(!on)
          setOn(!on)
        }}
        className="relative h-14 w-8 rounded-full border border-current"
      >
        <motion.span
          className="absolute left-1/2 size-5 -translate-x-1/2 rounded-full bg-current"
          animate={{ top: on ? 4 : 30 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
      <span className="font-mono text-[10px] uppercase tracking-widest opacity-60">{on ? 'on' : 'off'}</span>
    </div>
  )
}

/* --------------------------------- */
/* Slider: a draggable fader track   */
/* --------------------------------- */

function Fader({ className }: { className?: string }) {
  const [value, setValue] = useState(0.65)
  const dragging = useRef(false)
  const lastStep = useRef(6)
  const ref = useRef<HTMLDivElement>(null)

  const setFromEvent = (clientY: number) => {
    const rect = ref.current!.getBoundingClientRect()
    const v = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height))
    setValue(v)
    // Tick every 10% step
    const step = Math.round(v * 10)
    if (step !== lastStep.current) {
      lastStep.current = step
      playTick(0.8 + step * 0.06)
    }
  }

  return (
    <div className={`flex flex-col items-center gap-2 ${className ?? ''}`}>
      <div
        ref={ref}
        role="presentation"
        className="relative h-28 w-6 cursor-grab touch-none select-none active:cursor-grabbing"
        onPointerDown={(e) => {
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          setFromEvent(e.clientY)
        }}
        onPointerMove={(e) => dragging.current && setFromEvent(e.clientY)}
        onPointerUp={() => {
          dragging.current = false
        }}
      >
        <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current opacity-40" aria-hidden="true" />
        <motion.span
          className="absolute left-1/2 h-3.5 w-6 -translate-x-1/2 rounded-sm bg-current"
          style={{ top: `${(1 - value) * 100}%`, translateY: '-50%' }}
        />
      </div>
      <span className="font-mono text-[10px] uppercase tracking-widest opacity-60">{Math.round(value * 100)}</span>
    </div>
  )
}

/* ------------------------------------------------------------- */
/* Layout: scatter the gadgets along both side margins (xl only)  */
/* ------------------------------------------------------------- */

export function SkillsGadgets() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden text-muted-foreground/50 xl:block"
    >
      {/* Left rail */}
      <div className="pointer-events-auto absolute left-8 top-24 2xl:left-16">
        <div className="relative">
          <SpinGear size={88} teeth={14} spokes={5} baseSpeed={12} />
          {/* Meshed smaller gear, counter-rotating visually via negative base speed */}
          <SpinGear size={52} teeth={10} spokes={4} baseSpeed={-20} className="absolute -right-10 top-16 opacity-80" />
        </div>
      </div>
      <div className="pointer-events-auto absolute left-10 top-[46%] 2xl:left-20">
        <FlipSwitch />
      </div>
      <div className="pointer-events-auto absolute bottom-40 left-8 2xl:left-16">
        <SpinGear size={44} teeth={9} spokes={3} baseSpeed={16} className="opacity-70" />
      </div>

      {/* Right rail */}
      <div className="pointer-events-auto absolute right-8 top-32 2xl:right-16">
        <Knob />
      </div>
      <div className="pointer-events-auto absolute right-10 top-[52%] 2xl:right-20">
        <div className="relative">
          <SpinGear size={64} teeth={12} spokes={4} baseSpeed={-10} />
          <SpinGear size={40} teeth={9} spokes={3} baseSpeed={16} className="absolute -left-8 top-12 opacity-75" />
        </div>
      </div>
      <div className="pointer-events-auto absolute bottom-36 right-9 2xl:right-16">
        <Fader />
      </div>
    </div>
  )
}
