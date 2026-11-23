import type { RainConfig } from '../config/rain-config'
import type { Point, RainPalette } from '../model/glyph-style'
import { glyphStyle, pointerInfluence } from '../model/glyph-style'
import type { RainField } from '../model/rain-field'
import { sparkLevel, trailIntensity } from '../model/rain-field'

export interface RenderOptions {
  width: number
  height: number
  fontFamily: string
  pointer: Point | null
  palette: RainPalette
  config: Pick<RainConfig, 'cellSize' | 'fontSize' | 'pointerRadius' | 'alpha' | 'spark'>
}

type Context2D = Pick<
  CanvasRenderingContext2D,
  'clearRect' | 'fillText' | 'font' | 'fillStyle' | 'textAlign' | 'textBaseline'
>

/** Paints one frame. Glyphs sit at fractional positions, so streams glide rather than step. */
export function renderRain(ctx: Context2D, field: RainField, options: RenderOptions): void {
  const { width, height, fontFamily, pointer, palette, config } = options
  const { cellSize } = config
  const half = cellSize / 2

  ctx.clearRect(0, 0, width, height)
  ctx.font = `500 ${config.fontSize}px ${fontFamily}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (let column = 0; column < field.drops.length; column++) {
    const drop = field.drops[column]
    if (!drop) continue

    const x = column * cellSize + half
    const trail = drop.glyphs.length
    const spark = sparkLevel(drop, config.spark.duration)

    for (let offset = 0; offset < trail; offset++) {
      const y = (drop.head - offset) * cellSize + half
      if (y < -half) break // the rest of the tail is above the screen
      if (y > height + half) continue

      const style = glyphStyle(
        {
          intensity: trailIntensity(offset, trail),
          influence: pointerInfluence(x, y, pointer, config.pointerRadius),
          isHead: offset === 0,
          spark,
        },
        palette,
        config.alpha,
      )
      if (!style) continue
      ctx.fillStyle = style
      ctx.fillText(drop.glyphs[offset] === 1 ? '1' : '0', x, y)
    }
  }
}
