import type { GlyphTone } from './appearance'
import { glyphAppearance } from './appearance'
import type { Band } from './bands'
import { bandAt } from './bands'
import type { AssembleCells, CellLayer, Random } from './cells'
import { lowerBound } from './cells'
import type { AssembleConfig } from './config'
import { fadeAboveLine } from './line'

export interface AssembleFrame {
  now: number
  bands: readonly Band[]
  lineY: number
  /** Top of the viewport, px from the page root top. */
  viewTop: number
  viewHeight: number
  /** Page root size, px. */
  width: number
  height: number
  /** Horizontal offset of the page root on screen, px. */
  left: number
}

export interface AssembleStyle {
  fontFamily: string
  colors: Record<GlyphTone, string>
}

type Context2D = Pick<
  CanvasRenderingContext2D,
  'clearRect' | 'fillRect' | 'fillText' | 'font' | 'fillStyle' | 'globalAlpha'
>

const MIN_ALPHA = 0.02
const OVERSCAN_PX = 20

/** Start time of a cell's glyph: its band's activation + column delay + fall from the wave origin. */
export function cellStartTime(cells: AssembleCells, column: number, y: number, band: Band): number {
  const delay = cells.delay[column] ?? 0
  const speed = cells.speed[column] ?? 1
  return band.time + delay + Math.max(0, y - band.origin) / speed
}

function drawLayer(
  ctx: Context2D,
  cells: AssembleCells,
  layer: CellLayer,
  frame: AssembleFrame,
  style: AssembleStyle,
  config: AssembleConfig,
  random: Random,
): void {
  const top = Math.max(frame.viewTop - OVERSCAN_PX, frame.lineY - config.fadeAboveLinePx)
  const bottom = frame.viewTop + frame.viewHeight + OVERSCAN_PX

  for (let i = lowerBound(layer.y, layer.count, top); i < layer.count; i++) {
    const y = layer.y[i] ?? 0
    if (y > bottom) break

    const band = bandAt(frame.bands, y)
    if (!band) break // nothing below this has been scrolled into view yet

    const column = layer.column[i] ?? 0
    const look = glyphAppearance(
      frame.now - cellStartTime(cells, column, y, band),
      layer.inside[i] === 1,
      config,
    )
    if (!look) continue

    const alpha = look.alpha * fadeAboveLine(y, frame.lineY, config.fadeAboveLinePx)
    if (alpha < MIN_ALPHA) continue

    if (random() < config.flickerChance) layer.glyph[i] = layer.glyph[i] === 1 ? 0 : 1
    ctx.globalAlpha = alpha
    ctx.fillStyle = style.colors[look.tone]
    ctx.fillText(
      layer.glyph[i] === 1 ? '1' : '0',
      frame.left + (layer.x[i] ?? 0),
      y - frame.viewTop,
    )
  }
}

/** Paints the glyphs visible in the viewport and the scan line. */
export function drawAssemble(
  ctx: Context2D,
  cells: AssembleCells,
  frame: AssembleFrame,
  style: AssembleStyle,
  config: AssembleConfig,
  random: Random = Math.random,
): void {
  ctx.clearRect(0, 0, frame.width + frame.left, frame.viewHeight)

  ctx.font = `${config.font.coarse} ${style.fontFamily}`
  drawLayer(ctx, cells, cells.coarse, frame, style, config, random)
  ctx.font = `${config.font.fine} ${style.fontFamily}`
  drawLayer(ctx, cells, cells.fine, frame, style, config, random)

  const lineOnScreen = frame.lineY - frame.viewTop
  const sweeping = frame.lineY > 0 && frame.lineY < frame.height
  if (sweeping && lineOnScreen >= 0 && lineOnScreen <= frame.viewHeight) {
    ctx.globalAlpha = config.lineAlpha
    ctx.fillStyle = style.colors.accent
    ctx.fillRect(frame.left, lineOnScreen, frame.width, 1)
  }
  ctx.globalAlpha = 1
}
