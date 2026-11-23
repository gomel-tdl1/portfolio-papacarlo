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
  /** Strength of a random green flash, 0..1. Applied to the head only. */
  spark: number
  isHead: boolean
}

/**
 * Colour of one glyph. Grey by default, flashing green on a rare random spark, and blended
 * towards green near the pointer. Only falling glyphs are lit: an empty cell stays empty,
 * so the pointer glow follows the rain instead of painting a blob behind the text.
 */
export function glyphStyle(
  { intensity, influence, spark, isHead }: GlyphInput,
  palette: RainPalette,
  alpha: RainConfig['alpha'],
): string | null {
  if (intensity <= 0) return null

  const flash = isHead ? spark : 0
  const restingAlpha = (isHead ? alpha.head : alpha.trail) * intensity
  const litAlpha = Math.max(restingAlpha, alpha.pointer * intensity)
  const pointerAlpha = restingAlpha + (litAlpha - restingAlpha) * influence
  const finalAlpha = pointerAlpha + (Math.max(pointerAlpha, alpha.accent) - pointerAlpha) * flash
  if (finalAlpha < 0.01) return null

  return toRgba(mixRgb(palette.base, palette.accent, Math.max(influence, flash)), finalAlpha)
}
