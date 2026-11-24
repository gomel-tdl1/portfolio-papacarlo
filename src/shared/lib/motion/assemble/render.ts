import type { GlyphTone } from './appearance'
import { glyphAppearance } from './appearance'
import type { AssembleCells, CellLayer, Random } from './cells'
import { lowerBound } from './cells'
import type { AssembleConfig } from './config'
import { dissolveGlyph } from './dissolve'
import { fadeAboveLine } from './line'

export interface AssembleFrame {
  now: number
  /** When the element started assembling, ms (performance.now()). */
  start: number
  lineY: number
  /** Top of the viewport, px from the element's top. */
  viewTop: number
  viewHeight: number
  /** Element size, px. */
  width: number
  height: number
  /** Horizontal offset of the element on screen, px. */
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

/** When a cell's glyph lands: start + its column's delay + the fall from the top. */
export function cellStartTime(
  cells: AssembleCells,
  column: number,
  y: number,
  start: number,
): number {
  const delay = cells.delay[column] ?? 0
  const speed = cells.speed[column] ?? 1
  return start + delay + Math.max(0, y) / speed
}

interface CellLook {
  tone: GlyphTone
  alpha: number
  dy?: number
}

/**
 * Walks the cells of one layer that are inside [top, bottom] (cells are sorted by y) and
 * paints each with the look `lookAt` gives it. Shared by assembling and dissolving.
 */
function paintLayer(
  ctx: Context2D,
  layer: CellLayer,
  frame: Pick<AssembleFrame, 'viewTop' | 'left'>,
  range: { top: number; bottom: number },
  style: AssembleStyle,
  flickerChance: number,
  random: Random,
  lookAt: (i: number, y: number) => CellLook | null,
): void {
  for (let i = lowerBound(layer.y, layer.count, range.top); i < layer.count; i++) {
    const y = layer.y[i] ?? 0
    if (y > range.bottom) break

    const look = lookAt(i, y)
    if (!look || look.alpha < MIN_ALPHA) continue

    if (random() < flickerChance) layer.glyph[i] = layer.glyph[i] === 1 ? 0 : 1
    ctx.globalAlpha = look.alpha
    ctx.fillStyle = style.colors[look.tone]
    ctx.fillText(
      layer.glyph[i] === 1 ? '1' : '0',
      frame.left + (layer.x[i] ?? 0),
      y + (look.dy ?? 0) - frame.viewTop,
    )
  }
}

function eachLayer(
  ctx: Context2D,
  cells: AssembleCells,
  style: AssembleStyle,
  config: AssembleConfig,
  paint: (layer: CellLayer) => void,
): void {
  ctx.font = `${config.font.coarse} ${style.fontFamily}`
  paint(cells.coarse)
  ctx.font = `${config.font.fine} ${style.fontFamily}`
  paint(cells.fine)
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
  const range = {
    top: Math.max(frame.viewTop - OVERSCAN_PX, frame.lineY - config.fadeAboveLinePx),
    bottom: frame.viewTop + frame.viewHeight + OVERSCAN_PX,
  }

  eachLayer(ctx, cells, style, config, (layer) => {
    paintLayer(ctx, layer, frame, range, style, config.flickerChance, random, (i, y) => {
      const column = layer.column[i] ?? 0
      const look = glyphAppearance(
        frame.now - cellStartTime(cells, column, y, frame.start),
        layer.inside[i] === 1,
        config,
      )
      return (
        look && {
          ...look,
          alpha: look.alpha * fadeAboveLine(y, frame.lineY, config.fadeAboveLinePx),
        }
      )
    })
  })

  const lineOnScreen = frame.lineY - frame.viewTop
  const sweeping = frame.lineY > 0 && frame.lineY < frame.height
  if (sweeping && lineOnScreen >= 0 && lineOnScreen <= frame.viewHeight) {
    ctx.globalAlpha = config.lineAlpha
    ctx.fillStyle = style.colors.accent
    ctx.fillRect(frame.left, lineOnScreen, frame.width, 1)
  }
  ctx.globalAlpha = 1
}

/**
 * Paints a screen dissolving: every glyph starts as a solid copy of the content, then its
 * column lets go and the glyphs fall and fade.
 */
export function drawDissolve(
  ctx: Context2D,
  cells: AssembleCells,
  frame: Omit<AssembleFrame, 'lineY'>,
  style: AssembleStyle,
  config: AssembleConfig,
  random: Random = Math.random,
): void {
  ctx.clearRect(0, 0, frame.width + frame.left, frame.viewHeight)
  const range = { top: frame.viewTop - OVERSCAN_PX, bottom: frame.viewTop + frame.viewHeight }
  const stagger = config.dissolve.columnDelayMs / config.columnDelayMs

  eachLayer(ctx, cells, style, config, (layer) => {
    paintLayer(ctx, layer, frame, range, style, config.flickerChance, random, (i) => {
      const column = layer.column[i] ?? 0
      const letGo = frame.start + (cells.delay[column] ?? 0) * stagger
      return dissolveGlyph(frame.now - letGo, layer.inside[i] === 1, config)
    })
  })
  ctx.globalAlpha = 1
}
