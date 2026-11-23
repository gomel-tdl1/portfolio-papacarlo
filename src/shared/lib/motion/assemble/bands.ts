/**
 * The page is revealed in horizontal bands, in the order they scroll into view. Each band
 * remembers when it first became visible; its glyphs fall from that moment, and the scan
 * line may enter it only after `revealDelayMs`. Bands are contiguous and only ever grow
 * downwards, which is what makes the effect play exactly once.
 */
export interface Band {
  /** Top of the band, px from the top of the page root. */
  from: number
  /** Bottom of the band (exclusive), px. */
  to: number
  /** When the band became visible, ms (performance.now()). */
  time: number
  /** Where the falling wave starts: the band top, or the viewport top if the user jumped past. */
  origin: number
}

/**
 * Activates everything down to `to` at time `now`. `viewTop` keeps the wave starting at the
 * top of the screen when the user jumps far down (an anchor link), instead of above it.
 */
export function extendBands(
  bands: Band[],
  to: number,
  now: number,
  viewTop: number,
  mergeMs: number,
): void {
  const last = bands.at(-1)
  const from = last?.to ?? 0
  if (to <= from) return

  if (last && now - last.time < mergeMs) {
    last.to = to
    return
  }
  bands.push({ from, to, time: now, origin: Math.max(from, viewTop) })
}

/** The band that contains `y`, or undefined if `y` has not been scrolled into view yet. */
export function bandAt(bands: readonly Band[], y: number): Band | undefined {
  let lo = 0
  let hi = bands.length - 1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    const band = bands[mid]
    if (!band) return undefined
    if (y < band.from) hi = mid - 1
    else if (y >= band.to) lo = mid + 1
    else return band
  }
  return undefined
}

/** How far down the scan line may go: the bottom of the last band that had time to assemble. */
export function readyFrontier(bands: readonly Band[], now: number, delayMs: number): number {
  for (let i = bands.length - 1; i >= 0; i--) {
    const band = bands[i]
    if (band && now - band.time >= delayMs) return band.to
  }
  return 0
}
