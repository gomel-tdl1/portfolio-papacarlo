export interface RainConfig {
  /** Column width and glyph line height in CSS pixels. */
  cellSize: number
  /** Glyph font size in CSS pixels. */
  fontSize: number
  /** Fall speed range, in rows per second. */
  speed: readonly [min: number, max: number]
  /** Trail length range, in rows. */
  trail: readonly [min: number, max: number]
  /** Max idle gap before a column drops again, as a share of the screen height. Lower = denser rain. */
  respawnGap: number
  /**
   * Rare green flashes on a drop's head. `perSecond` is the chance per drop per second;
   * with ~100 columns this keeps one or two sparks on screen, so green stays a rare signal.
   */
  spark: { perSecond: number; duration: number }
  /** Chance per glyph per second to flip 0↔1. */
  flickerPerSecond: number
  /** Radius around the pointer, in CSS pixels, where glyphs turn green. */
  pointerRadius: number
  /** Alpha ceilings. Kept low so the rain never competes with the text above it. */
  alpha: {
    trail: number
    head: number
    accent: number
    pointer: number
  }
}

export const RAIN_CONFIG: RainConfig = {
  cellSize: 14,
  fontSize: 12,
  speed: [4, 9],
  trail: [14, 34],
  respawnGap: 0.15,
  spark: { perSecond: 0.04, duration: 0.5 },
  flickerPerSecond: 0.3,
  pointerRadius: 180,
  alpha: {
    trail: 0.16,
    head: 0.38,
    accent: 0.6,
    pointer: 0.55,
  },
}

/** Used only if the design tokens cannot be read (e.g. styles not loaded yet). */
export const RAIN_FALLBACK_TOKENS = {
  '--color-steel': '#9a9a9a',
  '--color-accent': '#00ff41',
  '--font-mono': 'monospace',
} as const
