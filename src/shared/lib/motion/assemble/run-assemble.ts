import { readCssVar } from '@/shared/lib/css'

import type { Band } from './bands'
import { extendBands, readyFrontier } from './bands'
import { buildCells } from './cells'
import type { AssembleConfig } from './config'
import { advanceLine } from './line'
import type { AssembleStyle } from './render'
import { drawAssemble } from './render'
import { collectTargets } from './targets'

const MAX_FRAME_MS = 100
const MAX_PIXEL_RATIO = 2

const HIDDEN = 'inset(0 0 100% 0)'

/** Clip that shows the page root down to the scan line and hides the rest. */
export const clipBelow = (height: number, lineY: number) =>
  `inset(0 0 ${Math.max(0, height - lineY)}px 0)`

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

/**
 * Plays the assemble effect over `root` until the whole of it has been revealed.
 * Returns a function that stops it early. `onDone` fires once, when fully revealed.
 */
export function runAssemble(
  root: HTMLElement,
  config: AssembleConfig,
  onDone: () => void,
): () => void {
  const overlay = createOverlay()
  if (!overlay) {
    onDone()
    return () => undefined
  }
  const { canvas, ctx } = overlay
  document.body.appendChild(canvas)

  const targets = collectTargets(root, config)
  const cells = buildCells(targets, config)
  const { height } = targets
  const rootBox = root.getBoundingClientRect()
  const rootDocTop = rootBox.top + window.scrollY
  const style: AssembleStyle = {
    fontFamily: readCssVar('--font-mono') || 'monospace',
    colors: {
      accent: readCssVar('--color-accent') || '#00ff41',
      ink: readCssVar('--color-ink') || '#ffffff',
      steel: readCssVar('--color-steel') || '#9a9a9a',
    },
  }

  const resizeCanvas = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
    canvas.width = Math.round(window.innerWidth * ratio)
    canvas.height = Math.round(window.innerHeight * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  resizeCanvas()

  const bands: Band[] = []
  let lineY = 0
  let last = performance.now()
  let frameId = 0
  let stopped = false

  const stop = () => {
    if (stopped) return
    stopped = true
    cancelAnimationFrame(frameId)
    window.removeEventListener('resize', finish)
    canvas.remove()
  }

  // A layout change invalidates every measured position, so reveal everything at once.
  function finish() {
    stop()
    root.style.clipPath = ''
    onDone()
  }

  const frame = (now: number) => {
    const dt = Math.min(now - last, MAX_FRAME_MS)
    last = now

    const viewTop = window.scrollY - rootDocTop
    const viewHeight = window.innerHeight
    extendBands(bands, Math.min(height, viewTop + viewHeight), now, viewTop, config.bandMergeMs)

    // Parts the visitor skipped entirely (an anchor jump) are revealed without the show.
    lineY = Math.max(lineY, viewTop - config.fadeAboveLinePx)
    const ready = readyFrontier(bands, now, config.revealDelayMs)
    const target = ready >= height ? height + config.fadeAboveLinePx : ready
    lineY = advanceLine(lineY, target, dt, config.lineSpeed)

    if (lineY >= height + config.fadeAboveLinePx) {
      finish()
      return
    }

    root.style.clipPath = clipBelow(height, lineY)
    drawAssemble(
      ctx,
      cells,
      { now, bands, lineY, viewTop, viewHeight, width: rootBox.width, height, left: rootBox.left },
      style,
      config,
    )
    frameId = requestAnimationFrame(frame)
  }

  root.style.clipPath = HIDDEN
  window.addEventListener('resize', finish)
  frameId = requestAnimationFrame(frame)
  return stop
}
