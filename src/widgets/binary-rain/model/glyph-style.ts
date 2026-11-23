import type { Rgb } from '@/shared/lib/color'
import { mixRgb, toRgba } from '@/shared/lib/color'

import type { RainConfig } from '../config/rain-config'

export interface Point {
  x: number
  y: number
}

export interface RainPalette {
  base: Rgb
  accent: Rgb
}

/** 0..1 smooth falloff around the pointer; 0 when there is no pointer (touch, keyboard). */
export function pointerInfluence(x: number, y: number, pointer: Point | null, radius: number) {
  if (!pointer || radius <= 0) return 0
  const distance = Math.hypot(x - pointer.x, y - pointer.y)
  const t = Math.max(0, 1 - distance / radius)
  return t * t * (3 - 2 * t)
}

interface GlyphInput {
  /** Remaining brightness after fading, 0..1. */
  intensity: number
  /** Proximity to the mouse, 0..1. */
  influence: number
  spark: boolean
}

/**
 * Colour of a glyph: dim grey, a rare green spark, or blended towards green (and a little
 * brighter) near the mouse, all scaled by how far it has faded.
 */
export function glyphStyle(
  { intensity, influence, spark }: GlyphInput,
  palette: RainPalette,
  alpha: RainConfig['alpha'],
): string {
  if (spark) {
    return toRgba(palette.accent, Math.max(alpha.spark, alpha.pointer * influence) * intensity)
  }
  const lit = alpha.base + (alpha.pointer - alpha.base) * influence
  return toRgba(mixRgb(palette.base, palette.accent, influence), lit * intensity)
}
