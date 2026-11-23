import type { AssembleConfig } from './config'

/**
 * Scan-line position `elapsedMs` after an element started assembling, px from its top.
 * It waits for `holdMs`, then sweeps past the bottom (plus the fade zone) in `sweepMs`,
 * so the last glyphs have dissolved when it finishes. 0 means "not started".
 */
export function lineAt(
  elapsedMs: number,
  height: number,
  config: Pick<AssembleConfig, 'holdMs' | 'sweepMs' | 'fadeAboveLinePx'>,
): number {
  if (elapsedMs <= config.holdMs) return 0
  const progress = Math.min(1, (elapsedMs - config.holdMs) / config.sweepMs)
  return progress * (height + config.fadeAboveLinePx)
}

/** Whether the sweep has fully passed the element and the effect can be removed. */
export const lineFinished = (lineY: number, height: number, fadePx: number) =>
  lineY >= height + fadePx

/** Glyphs above the line dissolve as it passes: 1 at the line, 0 at `distance` above it. */
export function fadeAboveLine(y: number, lineY: number, distance: number): number {
  if (y >= lineY) return 1
  return Math.max(0, 1 - (lineY - y) / distance)
}
