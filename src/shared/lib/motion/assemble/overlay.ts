import { readCssVar } from '@/shared/lib/css'

import type { AssembleStyle } from './render'

const MAX_PIXEL_RATIO = 2

/** Clip that hides an element entirely. */
export const HIDDEN_CLIP = 'inset(0 0 100% 0)'

export interface Overlay {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  style: AssembleStyle
  remove: () => void
}

/**
 * A viewport-sized canvas above the page for one effect run, removed when done.
 * Returns null where canvas 2D is unavailable; callers then skip straight to the result.
 */
export function createOverlay(): Overlay | null {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: 'var(--z-assemble)',
  })
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
  canvas.width = Math.round(window.innerWidth * ratio)
  canvas.height = Math.round(window.innerHeight * ratio)
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  document.body.appendChild(canvas)

  return {
    canvas,
    ctx,
    style: {
      fontFamily: readCssVar('--font-mono') || 'monospace',
      colors: {
        accent: readCssVar('--color-accent') || '#00ff41',
        ink: readCssVar('--color-ink') || '#ffffff',
        steel: readCssVar('--color-steel') || '#9a9a9a',
      },
    },
    remove: () => {
      canvas.remove()
    },
  }
}

/** A running effect: `finished` resolves when it ends (or is stopped). */
export interface Playback {
  finished: Promise<void>
  stop: () => void
}

/** Drives `frame` on every animation frame until it returns false or `stop` is called. */
export function playFrames(frame: (now: number) => boolean, onEnd: () => void): Playback {
  let id = 0
  let ended = false
  let resolve: () => void = () => undefined
  const finished = new Promise<void>((r) => {
    resolve = r
  })
  const end = () => {
    if (ended) return
    ended = true
    cancelAnimationFrame(id)
    onEnd()
    resolve()
  }
  const tick = (now: number) => {
    if (ended) return
    if (frame(now)) id = requestAnimationFrame(tick)
    else end()
  }
  id = requestAnimationFrame(tick)
  return { finished, stop: end }
}
