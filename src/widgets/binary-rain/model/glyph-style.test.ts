import { describe, expect, it } from 'vitest'

import { RAIN_CONFIG } from '../config/rain-config'
import { glyphStyle, pointerInfluence } from './glyph-style'

const palette = { base: { r: 154, g: 154, b: 154 }, accent: { r: 0, g: 255, b: 65 } }
const { alpha } = RAIN_CONFIG

const parse = (rgba: string | null) => {
  const match = /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(rgba ?? '')
  if (!match) throw new Error(`not rgba: ${String(rgba)}`)
  return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]), a: Number(match[4]) }
}

describe('pointerInfluence', () => {
  it('is 1 under the pointer and 0 at or beyond the radius', () => {
    expect(pointerInfluence(50, 50, { x: 50, y: 50 }, 100)).toBe(1)
    expect(pointerInfluence(150, 50, { x: 50, y: 50 }, 100)).toBe(0)
    expect(pointerInfluence(500, 50, { x: 50, y: 50 }, 100)).toBe(0)
  })

  it('falls off smoothly in between', () => {
    const near = pointerInfluence(60, 50, { x: 50, y: 50 }, 100)
    const far = pointerInfluence(90, 50, { x: 50, y: 50 }, 100)
    expect(near).toBeGreaterThan(far)
    expect(far).toBeGreaterThan(0)
  })

  it('is 0 without a pointer (touch devices)', () => {
    expect(pointerInfluence(0, 0, null, 100)).toBe(0)
  })
})

describe('glyphStyle', () => {
  const resting = { intensity: 1, influence: 0, spark: 0, isHead: false }

  it('renders nothing outside a falling trail, even under the pointer', () => {
    expect(glyphStyle({ ...resting, intensity: 0, influence: 1 }, palette, alpha)).toBeNull()
  })

  it('is grey and faint at rest', () => {
    const c = parse(glyphStyle(resting, palette, alpha))
    expect(c).toMatchObject({ r: 154, g: 154, b: 154 })
    expect(c.a).toBeCloseTo(alpha.trail)
  })

  it('flashes a sparking head green', () => {
    const c = parse(glyphStyle({ ...resting, isHead: true, spark: 1 }, palette, alpha))
    expect(c).toMatchObject({ r: 0, g: 255, b: 65 })
    expect(c.a).toBeCloseTo(alpha.accent)
  })

  it('fades the spark back to grey', () => {
    const half = parse(glyphStyle({ ...resting, isHead: true, spark: 0.5 }, palette, alpha))
    expect(half.g).toBeGreaterThan(154)
    expect(half.r).toBeLessThan(154)
    expect(half.a).toBeLessThan(alpha.accent)
  })

  it('never sparks tail glyphs', () => {
    const c = parse(glyphStyle({ ...resting, spark: 1 }, palette, alpha))
    expect(c).toMatchObject({ r: 154, g: 154, b: 154 })
  })

  it('turns green and brighter near the pointer', () => {
    const c = parse(glyphStyle({ ...resting, influence: 1 }, palette, alpha))
    expect(c).toMatchObject({ r: 0, g: 255, b: 65 })
    expect(c.a).toBeGreaterThan(alpha.trail)
  })

  it('never exceeds the pointer alpha ceiling, keeping text above it readable', () => {
    const c = parse(glyphStyle({ ...resting, isHead: true, influence: 1 }, palette, alpha))
    expect(c.a).toBeLessThanOrEqual(Math.max(alpha.head, alpha.pointer))
  })
})
