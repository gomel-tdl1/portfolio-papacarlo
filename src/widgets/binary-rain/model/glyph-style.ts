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
  /** Position inside the drop's tail, 0..1. */
  intensity: number
  /** Proximity to the pointer, 0..1. */
  influence: number
  isHead: boolean
  accent: boolean
}

/**
 * Colour of one glyph. Grey by default, green for a random "spark" head, and blended
 * towards green near the pointer. Only falling glyphs are lit: an empty cell stays empty,
 * so the pointer glow follows the rain instead of painting a blob behind the text.
 */
export function glyphStyle(
  { intensity, influence, isHead, accent }: GlyphInput,
  palette: RainPalette,
  alpha: RainConfig['alpha'],
): string | null {
  if (intensity <= 0) return null

  if (isHead && accent) return toRgba(palette.accent, alpha.accent)

  const restingAlpha = (isHead ? alpha.head : alpha.trail) * intensity
  const litAlpha = Math.max(restingAlpha, alpha.pointer * intensity)
  const finalAlpha = restingAlpha + (litAlpha - restingAlpha) * influence
  if (finalAlpha < 0.01) return null

  return toRgba(mixRgb(palette.base, palette.accent, influence), finalAlpha)
}
