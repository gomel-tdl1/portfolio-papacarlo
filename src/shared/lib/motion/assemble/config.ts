/**
 * "Assemble": a section builds itself out of falling 0/1 and a green scan line reveals the
 * real DOM. Values are ported from `assemble()` in the hero frame on the Doop canvas
 * (L1 · 912C34HZrN). Each `[data-assemble]` element plays it once, when it scrolls in.
 */
export interface AssembleConfig {
  /** Coarse grid for regular text and solid shapes, px. */
  cell: { width: number; height: number }
  /** Fine grid that traces the letter shapes of large text, px. */
  fine: { width: number; height: number }
  /** Text at least this large (px) is traced letter by letter on the fine grid. */
  largeTextPx: number
  /** How far around a target rect a cell still counts as inside, px. */
  hitSlopPx: number
  /** Max random delay before a column starts falling, ms. */
  columnDelayMs: number
  /** Range of column fall speeds, px per ms. */
  columnSpeed: readonly [min: number, max: number]
  /** Share of empty cells that still flash as background noise. */
  noiseChance: number
  /** Chance per frame that a visible glyph flips 0↔1. */
  flickerChance: number
  /** A glyph is green for this long after it lands, ms. */
  flashMs: number
  /** Glyphs inside targets ramp from `from` to `max` alpha over `rampMs`. */
  ink: { from: number; max: number; rampMs: number }
  /** Noise glyphs fade from `from` alpha to zero over `fadeMs`. */
  noise: { from: number; fadeMs: number }
  /** How long the glyphs assemble before the scan line starts, ms. */
  holdMs: number
  /** How long the scan line takes to sweep the whole element, ms. */
  sweepMs: number
  /** Leaving a screen: glyphs replace the content, then fall away column by column. */
  dissolve: {
    /** Max random delay before a column starts falling, ms. */
    columnDelayMs: number
    /** Downward acceleration of falling glyphs, px/ms². */
    gravity: number
    /** How long a falling glyph takes to fade out, ms. */
    fadeMs: number
    /** Brightness of the glyphs the moment they replace the content. */
    alpha: number
  }
  /** Glyphs fade out over this distance above the scan line, px. */
  fadeAboveLinePx: number
  lineAlpha: number
  /** Font weight and size of coarse and fine glyphs. */
  font: { coarse: string; fine: string }
}

export const ASSEMBLE_CONFIG: AssembleConfig = {
  cell: { width: 9, height: 14 },
  fine: { width: 5, height: 7 },
  largeTextPx: 48,
  hitSlopPx: 2,
  columnDelayMs: 600,
  columnSpeed: [1.2, 2.4],
  noiseChance: 0.08,
  flickerChance: 0.05,
  flashMs: 80,
  ink: { from: 0.4, max: 0.95, rampMs: 900 },
  noise: { from: 0.18, fadeMs: 1500 },
  holdMs: 1500,
  sweepMs: 1100,
  dissolve: { columnDelayMs: 260, gravity: 0.004, fadeMs: 420, alpha: 0.9 },
  fadeAboveLinePx: 160,
  lineAlpha: 0.7,
  font: { coarse: '500 11px', fine: '500 7px' },
}

/**
 * Faster profile for screen-to-screen transitions (page flips, route changes): the full
 * design timing (~2.6 s) is right for the first load but too slow for every flip.
 */
export const ASSEMBLE_TRANSITION_CONFIG: AssembleConfig = {
  ...ASSEMBLE_CONFIG,
  columnDelayMs: 260,
  columnSpeed: [2.6, 4.4],
  ink: { from: 0.4, max: 0.95, rampMs: 400 },
  noise: { from: 0.18, fadeMs: 700 },
  holdMs: 650,
  sweepMs: 550,
}
