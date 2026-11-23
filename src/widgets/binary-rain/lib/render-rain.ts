import type { Rgb } from '@/shared/lib/color'
import { toRgba } from '@/shared/lib/color'

import type { RainConfig } from '../config/rain-config'
import type { Point, RainPalette } from '../model/glyph-style'
import { glyphStyle, pointerInfluence } from '../model/glyph-style'
import type { RainColumns, Random } from '../model/rain-columns'
import { chanceOver, stepRainColumns } from '../model/rain-columns'

export interface RenderOptions {
  width: number
  height: number
  ground: Rgb
  fontFamily: string
  pointer: Point | null
  palette: RainPalette
  config: RainConfig
  random?: Random
}

type Context2D = Pick<
  CanvasRenderingContext2D,
  'fillRect' | 'fillText' | 'font' | 'fillStyle' | 'textAlign' | 'textBaseline'
>

/**
 * Advances the rain by `ticks` and paints the result over the previous frame:
 * first a translucent wash in the ground colour (this is what draws the trails),
 * then the glyphs printed during this step.
 */
export function renderRainFrame(
  ctx: Context2D,
  state: RainColumns,
  ticks: number,
  options: RenderOptions,
): void {
  const { width, height, ground, fontFamily, pointer, palette, config, random } = options

  ctx.fillStyle = toRgba(ground, chanceOver(config.fadePerTick, ticks))
  ctx.fillRect(0, 0, width, height)

  ctx.font = `400 ${config.fontSize}px ${fontFamily}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  stepRainColumns(
    state,
    ticks,
    config,
    ({ x, y, glyph, spark }) => {
      const influence = pointerInfluence(x, y, pointer, config.pointerRadius)
      ctx.fillStyle = glyphStyle({ influence, spark }, palette, config.alpha)
      ctx.fillText(glyph, x, y)
    },
    random,
  )
}
