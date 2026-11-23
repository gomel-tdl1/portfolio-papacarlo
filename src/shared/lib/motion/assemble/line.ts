/** Moves the scan line towards `target` at `speed` px/ms. It never moves up. */
export function advanceLine(lineY: number, target: number, dtMs: number, speed: number): number {
  if (lineY >= target) return lineY
  return Math.min(target, lineY + speed * dtMs)
}

/** Glyphs above the line dissolve as it passes: 1 at the line, 0 at `distance` above it. */
export function fadeAboveLine(y: number, lineY: number, distance: number): number {
  if (y >= lineY) return 1
  return Math.max(0, 1 - (lineY - y) / distance)
}
