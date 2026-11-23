import type { AssembleConfig } from './config'

export type Random = () => number

export interface Rect {
  left: number
  top: number
  right: number
  bottom: number
}

/** Pixel mask of large text, traced on the fine grid. Coordinates are page-root relative. */
export interface GlyphMask {
  rect: Rect
  /** Whether any opaque pixel of the text falls inside the given box. */
  hit: (x: number, y: number, width: number, height: number) => boolean
}

export interface AssembleTargets {
  width: number
  height: number
  /** Regular text lines and `[data-solid]` shapes. */
  rects: readonly Rect[]
  /** Large text, traced letter by letter. */
  masks: readonly GlyphMask[]
}

/** A flat, y-sorted list of glyph cells. Typed arrays keep large pages cheap to draw. */
export interface CellLayer {
  count: number
  x: Float32Array
  /** Text baseline, px from the page root top. */
  y: Float32Array
  /** Coarse column, which decides the start delay and fall speed. */
  column: Uint16Array
  inside: Uint8Array
  glyph: Uint8Array
}

export interface AssembleCells {
  /** Per coarse column: start delay (ms) and fall speed (px/ms). */
  delay: Float32Array
  speed: Float32Array
  coarse: CellLayer
  fine: CellLayer
}

type CellsConfig = Pick<
  AssembleConfig,
  'cell' | 'fine' | 'hitSlopPx' | 'columnDelayMs' | 'columnSpeed' | 'noiseChance'
>

interface DraftCell {
  x: number
  y: number
  column: number
  inside: boolean
}

function toLayer(cells: DraftCell[], random: Random): CellLayer {
  const layer: CellLayer = {
    count: cells.length,
    x: new Float32Array(cells.length),
    y: new Float32Array(cells.length),
    column: new Uint16Array(cells.length),
    inside: new Uint8Array(cells.length),
    glyph: new Uint8Array(cells.length),
  }
  cells.forEach((cell, i) => {
    layer.x[i] = cell.x
    layer.y[i] = cell.y
    layer.column[i] = cell.column
    layer.inside[i] = cell.inside ? 1 : 0
    layer.glyph[i] = random() < 0.5 ? 0 : 1
  })
  return layer
}

const inRect = (x: number, y: number, r: Rect) =>
  x >= r.left && x <= r.right && y >= r.top && y <= r.bottom

/** Lays the content out as glyph cells: what is text becomes solid, the rest sparse noise. */
export function buildCells(
  targets: AssembleTargets,
  config: CellsConfig,
  random: Random = Math.random,
): AssembleCells {
  const { width: cw, height: ch } = config.cell
  const columns = Math.max(0, Math.ceil(targets.width / cw))
  const rows = Math.max(0, Math.ceil(targets.height / ch))
  const [minSpeed, maxSpeed] = config.columnSpeed

  const delay = Float32Array.from({ length: columns }, () => random() * config.columnDelayMs)
  const speed = Float32Array.from(
    { length: columns },
    () => minSpeed + random() * (maxSpeed - minSpeed),
  )

  // Mark every coarse cell whose centre lies inside a target rect (plus slop).
  const grid = new Uint8Array(columns * rows)
  const slop = config.hitSlopPx
  for (const rect of targets.rects) {
    const c0 = Math.max(0, Math.ceil((rect.left - slop) / cw - 0.5))
    const c1 = Math.min(columns - 1, Math.floor((rect.right + slop) / cw - 0.5))
    const r0 = Math.max(0, Math.ceil((rect.top - slop) / ch - 0.5))
    const r1 = Math.min(rows - 1, Math.floor((rect.bottom + slop) / ch - 0.5))
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) grid[r * columns + c] = 1
  }

  const coarse: DraftCell[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const cx = c * cw + cw / 2
      const cy = r * ch + ch / 2
      // Large text is drawn by the fine layer; the coarse grid only adds noise around it.
      const inside =
        grid[r * columns + c] === 1 && !targets.masks.some((m) => inRect(cx, cy, m.rect))
      if (!inside && random() > config.noiseChance) continue
      coarse.push({ x: c * cw, y: r * ch + ch - 3, column: c, inside })
    }
  }

  const { width: fw, height: fh } = config.fine
  const fine: DraftCell[] = []
  for (const mask of targets.masks) {
    for (let py = mask.rect.top; py < mask.rect.bottom; py += fh) {
      for (let px = mask.rect.left; px < mask.rect.right; px += fw) {
        if (!mask.hit(px, py, fw, fh)) continue
        const column = Math.min(columns - 1, Math.max(0, Math.floor(px / cw)))
        fine.push({ x: px, y: py + fh - 1, column, inside: true })
      }
    }
  }
  fine.sort((a, b) => a.y - b.y)

  return { delay, speed, coarse: toLayer(coarse, random), fine: toLayer(fine, random) }
}

/** Index of the first cell with `y >= value` (cells are sorted by y). */
export function lowerBound(values: Float32Array, count: number, value: number): number {
  let lo = 0
  let hi = count
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if ((values[mid] ?? 0) < value) lo = mid + 1
    else hi = mid
  }
  return lo
}
