/**
 * Background rain, ported from the hero frame on the Doop canvas (L1 · 912C34HZrN):
 * every 60 ms each column may print one 0/1 at its current height and slides down by
 * 0.35 rows, while the previous frame is dimmed by a translucent black wash. The overlap
 * of half-faded glyphs is what gives the design its dense, shimmering streaks.
 *
 * The values below are per design "tick"; the renderer scales them by real frame time,
 * so the look matches the design while moving every display frame (smooth on 60–120 Hz).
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
  /** Chance per tick that a column prints a glyph. */
  printChance: number
  /** Chance per tick that a column that has left the screen restarts at the top. */
  restartChance: number
  /** Chance that a printed glyph is a green spark. */
  sparkChance: number
  /** Opacity of the black wash laid over the previous frame each tick (trail length). */
  fadePerTick: number
  /** Ticks simulated before the first paint, so the page never starts empty. */
  warmupTicks: number
  /** Radius around the mouse where printed glyphs turn green, px. */
  pointerRadius: number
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
  fadePerTick: 0.12,
  warmupTicks: 90,
  pointerRadius: 180,
  alpha: { base: 0.15, spark: 0.5, pointer: 0.55 },
}

/** Used only if the design tokens cannot be read (e.g. styles not loaded yet). */
export const RAIN_FALLBACK_TOKENS = {
  '--color-ground': '#000000',
  '--color-steel': '#9a9a9a',
  '--color-accent': '#00ff41',
  '--font-mono': 'monospace',
} as const
