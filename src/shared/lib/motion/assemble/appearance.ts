import type { AssembleConfig } from './config'

export type GlyphTone = 'accent' | 'ink' | 'steel'

export interface GlyphAppearance {
  tone: GlyphTone
  alpha: number
}

/**
 * How a glyph looks `ageMs` after it lands: a green flash, then white and solid if it is
 * part of the content, or a grey speck that fades away if it is background noise.
 */
export function glyphAppearance(
  ageMs: number,
  inside: boolean,
  config: Pick<AssembleConfig, 'flashMs' | 'ink' | 'noise'>,
): GlyphAppearance | null {
  if (ageMs < 0) return null
  if (ageMs < config.flashMs) return { tone: 'accent', alpha: 1 }

  if (inside) {
    const { from, max, rampMs } = config.ink
    return { tone: 'ink', alpha: Math.min(max, from + ageMs / rampMs) }
  }

  const alpha = config.noise.from - ageMs / config.noise.fadeMs
  return alpha > 0 ? { tone: 'steel', alpha } : null
}
