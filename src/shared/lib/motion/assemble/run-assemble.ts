import { buildCells } from './cells'
import type { AssembleConfig } from './config'
import { lineAt, lineFinished } from './line'
import type { Playback } from './overlay'
import { createOverlay, HIDDEN_CLIP, playFrames } from './overlay'
import { drawAssemble } from './render'
import { collectTargets } from './targets'

/** Clip that shows an element down to the scan line and hides the rest. */
export const clipBelow = (height: number, lineY: number) =>
  `inset(0 0 ${String(Math.max(0, height - lineY))}px 0)`

/**
 * Builds an element out of falling 0/1: glyphs rain into its content, then the scan line
 * reveals the real DOM and the overlay is removed. Follows the element if it moves.
 * Ending early (stop, resize) always leaves the element fully revealed.
 */
export function assembleElement(element: HTMLElement, config: AssembleConfig): Playback {
  const overlay = createOverlay()
  if (!overlay) {
    element.style.clipPath = ''
    return { finished: Promise.resolve(), stop: () => undefined }
  }

  const targets = collectTargets(element, config)
  const cells = buildCells(targets, config)
  const { width, height } = targets
  const start = performance.now()
  element.style.clipPath = HIDDEN_CLIP

  const playback = playFrames(
    (now) => {
      const lineY = lineAt(now - start, height, config)
      if (lineFinished(lineY, height, config.fadeAboveLinePx)) return false
      const box = element.getBoundingClientRect()
      element.style.clipPath = lineY > 0 ? clipBelow(height, lineY) : HIDDEN_CLIP
      drawAssemble(
        overlay.ctx,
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
        overlay.style,
        config,
      )
      return true
    },
    () => {
      window.removeEventListener('resize', playback.stop)
      overlay.remove()
      element.style.clipPath = ''
    },
  )
  // A layout change invalidates every measured position: just show the result.
  window.addEventListener('resize', playback.stop)
  return playback
}
