import type { GlyphTone } from './appearance'
import type { AssembleConfig } from './config'

export interface DissolveLook {
  tone: GlyphTone
  alpha: number
  /** How far the glyph has fallen, px. */
  dy: number
}

type DissolveConfig = Pick<AssembleConfig, 'dissolve'>

/**
 * A glyph of a screen that is going away: it starts as a solid copy of the content
 * (`ageMs` < 0 is the wait before its column lets go), then falls and fades out.
 */
export function dissolveGlyph(
  ageMs: number,
  inside: boolean,
  config: DissolveConfig,
): DissolveLook | null {
  const { alpha, gravity, fadeMs } = config.dissolve
  const start = inside ? alpha : alpha * 0.3
  if (ageMs <= 0) return { tone: inside ? 'ink' : 'steel', alpha: start, dy: 0 }
  const remaining = start * (1 - ageMs / fadeMs)
  if (remaining <= 0) return null
  return {
    tone: ageMs < fadeMs / 3 && inside ? 'ink' : 'steel',
    alpha: remaining,
    dy: 0.5 * gravity * ageMs ** 2,
  }
}

/** Total time from the start of a dissolve until the last glyph is gone, ms. */
export const dissolveDuration = (config: DissolveConfig) =>
  config.dissolve.columnDelayMs + config.dissolve.fadeMs
