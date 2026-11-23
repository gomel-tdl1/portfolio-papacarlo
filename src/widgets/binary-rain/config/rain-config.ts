/**
 * Background rain, after the hero frame on the Doop canvas (L1 · 912C34HZrN): each column's
 * head slides down 0.35 rows per 60 ms "tick" and prints a 0/1 into most cells it passes;
 * printed glyphs fade at the design's trail rate (12 % per tick).
 *
 * Glyphs live in a fixed grid, one per cell: a new glyph replaces the old one instead of
 * being stamped on top of it, so trails stay crisp. Only the head moves at sub-pixel
 * precision, which keeps the fall smooth. Rates are per tick and scaled by frame time.
 */
export interface RainConfig {
  /** Length of one design tick, ms. */
  tickMs: number
  /** Column width and row height, px. */
  cellSize: number
  /** Glyph font size, px. */
  fontSize: number
  /** Rows a column slides per tick. */
  rowsPerTick: number
  /** Chance that the head leaves a glyph in a cell it passes (gaps make the trails breathe). */
  printChance: number
  /** Chance per tick that a column that has left the screen restarts at the top. */
  restartChance: number
  /** Chance that a printed glyph is a green spark. */
  sparkChance: number
  /** Share of a glyph's brightness lost per tick (trail length). */
  fadePerTick: number
  /** Ticks simulated before the first paint, so the page never starts empty. */
  warmupTicks: number
  /** Radius around the mouse where printed glyphs turn green, px. */
  pointerRadius: number
  /**
   * How fast the mouse trail fades, ms to half brightness. The cursor paints a glow that
   * lingers behind it like an eraser stroke and shrinks back towards the mouse.
   */
  pointerTrailHalfLifeMs: number
  alpha: {
    /** Resting grey glyph. */
    base: number
    /** Random green spark. */
    spark: number
    /** Glyph right under the mouse. Capped so text above stays readable. */
    pointer: number
  }
}

export const RAIN_CONFIG: RainConfig = {
  tickMs: 60,
  cellSize: 14,
  fontSize: 12,
  rowsPerTick: 0.35,
  printChance: 0.65,
  restartChance: 0.02,
  sparkChance: 0.01,
  fadePerTick: 0.06,
  warmupTicks: 90,
  pointerRadius: 140,
  pointerTrailHalfLifeMs: 600,
  alpha: { base: 0.15, spark: 0.5, pointer: 0.55 },
}

/** Used only if the design tokens cannot be read (e.g. styles not loaded yet). */
export const RAIN_FALLBACK_TOKENS = {
  '--color-steel': '#9a9a9a',
  '--color-accent': '#00ff41',
  '--font-mono': 'monospace',
} as const
