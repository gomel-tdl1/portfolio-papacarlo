import { buildCells } from './cells'
import type { AssembleConfig } from './config'
import { dissolveDuration } from './dissolve'
import type { Playback } from './overlay'
import { createOverlay, HIDDEN_CLIP, playFrames } from './overlay'
import { drawDissolve } from './render'
import { collectTargets } from './targets'

/**
 * Takes an element apart: its content is swapped for glyphs, which then fall away.
 * The element stays hidden afterwards; the caller decides what replaces it.
 */
export function dissolveElement(element: HTMLElement, config: AssembleConfig): Playback {
  const overlay = createOverlay()
  // Background noise would make the content look like it smears; keep only the content.
  const cells = overlay
    ? buildCells(collectTargets(element, config), { ...config, noiseChance: 0.02 })
    : null
  element.style.clipPath = HIDDEN_CLIP
  if (!overlay || !cells) return { finished: Promise.resolve(), stop: () => undefined }

  const box = element.getBoundingClientRect()
  const start = performance.now()
  const duration = dissolveDuration(config)

  return playFrames(
    (now) => {
      if (now - start > duration) return false
      drawDissolve(
        overlay.ctx,
        cells,
        {
          now,
          start,
          viewTop: -box.top,
          viewHeight: window.innerHeight,
          width: box.width,
          height: box.height,
          left: box.left,
        },
        overlay.style,
        config,
      )
      return true
    },
    () => {
      overlay.remove()
    },
  )
}
