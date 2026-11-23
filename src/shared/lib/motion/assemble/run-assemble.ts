import { readCssVar } from '@/shared/lib/css'

import { buildCells } from './cells'
import type { AssembleConfig } from './config'
import { lineAt, lineFinished } from './line'
import type { AssembleStyle } from './render'
import { drawAssemble } from './render'
import { collectTargets } from './targets'

const MAX_PIXEL_RATIO = 2

/** Clip that hides an element entirely until it assembles. */
export const HIDDEN_CLIP = 'inset(0 0 100% 0)'

/** Clip that shows an element down to the scan line and hides the rest. */
export const clipBelow = (height: number, lineY: number) =>
  `inset(0 0 ${String(Math.max(0, height - lineY))}px 0)`

function createOverlay(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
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
  return ctx ? { canvas, ctx } : null
}

const readStyle = (): AssembleStyle => ({
  fontFamily: readCssVar('--font-mono') || 'monospace',
  colors: {
    accent: readCssVar('--color-accent') || '#00ff41',
    ink: readCssVar('--color-ink') || '#ffffff',
    steel: readCssVar('--color-steel') || '#9a9a9a',
  },
})

/**
 * Plays the assemble effect over one element: glyphs rain into its content, then the scan
 * line reveals the real DOM and the overlay is removed. Follows the element if the page
 * scrolls meanwhile. Returns a function that stops it early; `onDone` fires once at the end.
 */
export function runAssemble(
  element: HTMLElement,
  config: AssembleConfig,
  onDone: () => void,
): () => void {
  const overlay = createOverlay()
  if (!overlay) {
    element.style.clipPath = ''
    onDone()
    return () => undefined
  }
  const { canvas, ctx } = overlay
  document.body.appendChild(canvas)

  const targets = collectTargets(element, config)
  const cells = buildCells(targets, config)
  const { width, height } = targets
  const style = readStyle()

  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
  canvas.width = Math.round(window.innerWidth * ratio)
  canvas.height = Math.round(window.innerHeight * ratio)
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

  const start = performance.now()
  let frameId = 0
  let stopped = false

  const stop = () => {
    if (stopped) return
    stopped = true
    cancelAnimationFrame(frameId)
    window.removeEventListener('resize', finish)
    canvas.remove()
  }

  // Also used on resize: a layout change invalidates every measured position.
  function finish() {
    stop()
    element.style.clipPath = ''
    onDone()
  }

  const frame = (now: number) => {
    const lineY = lineAt(now - start, height, config)
    if (lineFinished(lineY, height, config.fadeAboveLinePx)) {
      finish()
      return
    }
    const box = element.getBoundingClientRect()
    element.style.clipPath = lineY > 0 ? clipBelow(height, lineY) : HIDDEN_CLIP
    drawAssemble(
      ctx,
      cells,
      {
        now,
        start,
        lineY,
        viewTop: -box.top,
        viewHeight: window.innerHeight,
        width,
        height,
        left: box.left,
      },
      style,
      config,
    )
    frameId = requestAnimationFrame(frame)
  }

  element.style.clipPath = HIDDEN_CLIP
  window.addEventListener('resize', finish)
  frameId = requestAnimationFrame(frame)
  return stop
}
