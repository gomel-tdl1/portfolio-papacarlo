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

/**
 * Colour of a freshly printed glyph: dim grey, a rare green spark, or blended towards
 * green (and slightly brighter) near the mouse. The trail wash fades it afterwards.
 */
export function glyphStyle(
  { influence, spark }: { influence: number; spark: boolean },
  palette: RainPalette,
  alpha: RainConfig['alpha'],
): string {
  if (spark) return toRgba(palette.accent, Math.max(alpha.spark, alpha.pointer * influence))
  const finalAlpha = alpha.base + (alpha.pointer - alpha.base) * influence
  return toRgba(mixRgb(palette.base, palette.accent, influence), finalAlpha)
}
