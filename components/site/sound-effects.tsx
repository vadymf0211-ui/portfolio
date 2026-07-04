'use client'

import { useEffect, useRef } from 'react'

/**
 * Global UI sounds synthesized with Web Audio — no audio files needed.
 * Modeled after a soft mechanical keyboard:
 * - hover  = feather-light key brush (filtered noise tick)
 * - click  = "thock" (noise transient + low sine body, slight pitch randomization)
 * Respects prefers-reduced-motion and stays silent until first user gesture.
 */
export function SoundEffects() {
  const ctxRef = useRef<AudioContext | null>(null)
  const noiseRef = useRef<AudioBuffer | null>(null)
  const lastHoverRef = useRef(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const getCtx = () => {
      if (!ctxRef.current) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        if (!Ctor) return null
        ctxRef.current = new Ctor()
      }
      if (ctxRef.current.state === 'suspended') ctxRef.current.resume()
      return ctxRef.current
    }

    /** Shared 100ms white-noise buffer, generated once. */
    const getNoise = (ctx: AudioContext) => {
      if (!noiseRef.current) {
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
        noiseRef.current = buffer
      }
      return noiseRef.current
    }

    /** Feather-light key brush for hover. */
    const brush = () => {
      const ctx = getCtx()
      if (!ctx || ctx.state !== 'running') return
      const t = ctx.currentTime
      const src = ctx.createBufferSource()
      src.buffer = getNoise(ctx)
      src.playbackRate.value = 0.9 + Math.random() * 0.2

      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 3400 + Math.random() * 600
      bp.Q.value = 2.2

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.022, t + 0.003)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045)

      src.connect(bp)
      bp.connect(gain)
      gain.connect(ctx.destination)
      src.start(t)
      src.stop(t + 0.06)
    }

    /** Soft mechanical "thock" for click / keypress. */
    const thock = (softer = false) => {
      const ctx = getCtx()
      if (!ctx || ctx.state !== 'running') return
      const t = ctx.currentTime
      const vel = softer ? 0.6 : 1
      const detune = 0.88 + Math.random() * 0.24

      // 1) Noise transient — the plastic "tap"
      const src = ctx.createBufferSource()
      src.buffer = getNoise(ctx)
      src.playbackRate.value = detune

      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 1500 * detune
      bp.Q.value = 1.1

      const noiseGain = ctx.createGain()
      noiseGain.gain.setValueAtTime(0, t)
      noiseGain.gain.linearRampToValueAtTime(0.055 * vel, t + 0.002)
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055)

      src.connect(bp)
      bp.connect(noiseGain)
      noiseGain.connect(ctx.destination)
      src.start(t)
      src.stop(t + 0.07)

      // 2) Low sine body — the wooden "thock" resonance
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(155 * detune, t)
      osc.frequency.exponentialRampToValueAtTime(95 * detune, t + 0.07)

      const oscGain = ctx.createGain()
      oscGain.gain.setValueAtTime(0, t)
      oscGain.gain.linearRampToValueAtTime(0.05 * vel, t + 0.004)
      oscGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)

      osc.connect(oscGain)
      oscGain.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.1)
    }

    const isInteractive = (target: EventTarget | null): boolean =>
      target instanceof Element && !!target.closest('a, button, [role="button"], input, textarea, select, [data-sound]')

    // Unlock audio on the first gesture so hover sounds can play afterwards
    const unlock = () => {
      getCtx()
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (!isInteractive(e.target)) return
      const el = (e.target as Element).closest('a, button, [role="button"], [data-sound]')
      if (!el || (e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) return
      const now = performance.now()
      if (now - lastHoverRef.current < 70) return
      lastHoverRef.current = now
      brush()
    }

    const onClick = (e: MouseEvent) => {
      if (!isInteractive(e.target)) return
      thock()
    }

    // Real keyboard feel while typing in the contact form fields
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target
      if (!(target instanceof HTMLInputElement) && !(target instanceof HTMLTextAreaElement)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      thock(true)
    }

    document.addEventListener('pointerover', onPointerOver, { passive: true })
    document.addEventListener('click', onClick, { passive: true })
    document.addEventListener('keydown', onKeyDown, { passive: true })

    return () => {
      document.removeEventListener('pointerover', onPointerOver)
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      ctxRef.current?.close()
      ctxRef.current = null
      noiseRef.current = null
    }
  }, [])

  return null
}
