import type { Point } from './glyph-style'
import { pointerInfluence } from './glyph-style'

/**
 * Where the mouse has recently been, as a glow value (0..1) per rain cell. The cursor stamps
 * glow along its path; the glow decays over time, so a trail lingers behind the cursor and
 * smoothly shrinks back to it, like an eraser stroke healing over.
 */
export interface PointerTrail {
  columns: number
  rows: number
  cellSize: number
  glow: Float32Array
}

export function createPointerTrail(width: number, height: number, cellSize: number): PointerTrail {
  const columns = Math.max(0, Math.ceil(width / cellSize))
  const rows = Math.max(0, Math.ceil(height / cellSize))
  return { columns, rows, cellSize, glow: new Float32Array(columns * rows) }
}

function stampAt(trail: PointerTrail, at: Point, radius: number): void {
  const { cellSize, columns, rows, glow } = trail
  const c0 = Math.max(0, Math.floor((at.x - radius) / cellSize))
  const c1 = Math.min(columns - 1, Math.floor((at.x + radius) / cellSize))
  const r0 = Math.max(0, Math.floor((at.y - radius) / cellSize))
  const r1 = Math.min(rows - 1, Math.floor((at.y + radius) / cellSize))

  for (let row = r0; row <= r1; row++) {
    for (let column = c0; column <= c1; column++) {
      const value = pointerInfluence(
        column * cellSize + cellSize / 2,
        row * cellSize + cellSize / 2,
        at,
        radius,
      )
      const cell = row * columns + column
      // Max, not sum: crossing your own trail must not make it brighter than the cursor.
      if (value > (glow[cell] ?? 0)) glow[cell] = value
    }
  }
}

/**
 * Paints glow along the segment the mouse travelled since the last frame, so a fast flick
 * leaves a continuous stroke rather than dotted blobs.
 */
export function stampPointerTrail(
  trail: PointerTrail,
  from: Point | null,
  to: Point,
  radius: number,
): void {
  const start = from ?? to
  const distance = Math.hypot(to.x - start.x, to.y - start.y)
  const steps = Math.max(1, Math.ceil(distance / (radius / 3)))
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    stampAt(trail, { x: start.x + (to.x - start.x) * t, y: start.y + (to.y - start.y) * t }, radius)
  }
}

/** Fades the whole trail: after `halfLifeMs` every value is half as bright. */
export function decayPointerTrail(trail: PointerTrail, dtMs: number, halfLifeMs: number): void {
  const factor = 0.5 ** (dtMs / halfLifeMs)
  const { glow } = trail
  for (let i = 0; i < glow.length; i++) {
    const value = (glow[i] ?? 0) * factor
    glow[i] = value < 0.005 ? 0 : value
  }
}

/** Glow of the cell at the given grid position; 0 outside the grid. */
export function trailGlowAt(trail: PointerTrail, column: number, row: number): number {
  if (column < 0 || row < 0 || column >= trail.columns || row >= trail.rows) return 0
  return trail.glow[row * trail.columns + column] ?? 0
}
