import { describe, expect, it } from 'vitest'

import { RAIN_CONFIG } from '../config/rain-config'
import { glyphStyle, pointerInfluence } from './glyph-style'

const palette = { base: { r: 154, g: 154, b: 154 }, accent: { r: 0, g: 255, b: 65 } }
const { alpha } = RAIN_CONFIG
const fresh = { intensity: 1, influence: 0, spark: false }

const parse = (rgba: string) => {
  const match = /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(rgba)
  if (!match) throw new Error(`not rgba: ${rgba}`)
  return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]), a: Number(match[4]) }
}

describe('pointerInfluence', () => {
  it('is 1 under the pointer and 0 at or beyond the radius', () => {
    expect(pointerInfluence(50, 50, { x: 50, y: 50 }, 100)).toBe(1)
    expect(pointerInfluence(150, 50, { x: 50, y: 50 }, 100)).toBe(0)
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
  it('is dim grey at rest, as in the design', () => {
    const c = parse(glyphStyle(fresh, palette, alpha))
    expect(c).toMatchObject({ r: 154, g: 154, b: 154 })
    expect(c.a).toBeCloseTo(alpha.base)
  })

  it('fades with the glyph', () => {
    expect(parse(glyphStyle({ ...fresh, intensity: 0.5 }, palette, alpha)).a).toBeCloseTo(
      alpha.base / 2,
    )
  })

  it('prints a spark in green', () => {
    const c = parse(glyphStyle({ ...fresh, spark: true }, palette, alpha))
    expect(c).toMatchObject({ r: 0, g: 255, b: 65 })
    expect(c.a).toBeCloseTo(alpha.spark)
  })

  it('turns green and brighter near the mouse, up to the readability cap', () => {
    const c = parse(glyphStyle({ ...fresh, influence: 1 }, palette, alpha))
    expect(c).toMatchObject({ r: 0, g: 255, b: 65 })
    expect(c.a).toBeCloseTo(alpha.pointer)
  })
})
