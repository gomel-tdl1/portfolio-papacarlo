import type { RainConfig } from '../config/rain-config'
import type { Point, RainPalette } from '../model/glyph-style'
import { glyphStyle, pointerInfluence } from '../model/glyph-style'
import type { RainGrid } from '../model/rain-grid'
import { fadeAfter } from '../model/rain-grid'

export interface RenderOptions {
  now: number
  width: number
  height: number
  fontFamily: string
  pointer: Point | null
  palette: RainPalette
  config: RainConfig
}

type Context2D = Pick<
  CanvasRenderingContext2D,
  'clearRect' | 'fillText' | 'font' | 'fillStyle' | 'textAlign' | 'textBaseline'
>

/** Below this a glyph is invisible on black; skipping it saves most of the draw calls. */
const MIN_INTENSITY = 0.03

/**
 * Paints the current state from scratch: every lit cell once, plus each column's head at its
 * sub-pixel position. Nothing is stamped over the previous frame, so glyphs never pile up.
 */
export function renderRain(ctx: Context2D, grid: RainGrid, options: RenderOptions): void {
  const { now, width, height, fontFamily, pointer, palette, config } = options
  const { cellSize } = config
  const half = cellSize / 2
  const draw = (glyph: number, x: number, y: number, intensity: number, spark: boolean) => {
    const influence = pointerInfluence(x, y, pointer, config.pointerRadius)
    ctx.fillStyle = glyphStyle({ intensity, influence, spark }, palette, config.alpha)
    ctx.fillText(glyph === 1 ? '1' : '0', x, y)
  }

  ctx.clearRect(0, 0, width, height)
  ctx.font = `400 ${config.fontSize}px ${fontFamily}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (let row = 0; row < grid.rows; row++) {
    const y = row * cellSize + half
    for (let column = 0; column < grid.columns; column++) {
      const cell = row * grid.columns + column
      const intensity = fadeAfter(now - (grid.born[cell] ?? Number.NEGATIVE_INFINITY), config)
      if (intensity < MIN_INTENSITY) continue
      draw(grid.glyph[cell] ?? 0, column * cellSize + half, y, intensity, grid.spark[cell] === 1)
    }
  }

  for (let column = 0; column < grid.columns; column++) {
    const head = grid.heads[column] ?? 0
    if (head < 0 || head >= grid.rows) continue
    draw(grid.headGlyph[column] ?? 0, column * cellSize + half, head * cellSize + half, 1, false)
  }
}
