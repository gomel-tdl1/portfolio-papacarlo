import { describe, expect, it } from 'vitest'

import {
  createPointerTrail,
  decayPointerTrail,
  stampPointerTrail,
  trailGlowAt,
} from './pointer-trail'

/** 20 × 5 cells of 10 px. */
const trail = () => createPointerTrail(200, 50, 10)

describe('stampPointerTrail', () => {
  it('lights the cells under the cursor, brightest at the centre', () => {
    const t = trail()
    stampPointerTrail(t, null, { x: 55, y: 25 }, 30)
    expect(trailGlowAt(t, 5, 2)).toBe(1)
    expect(trailGlowAt(t, 6, 2)).toBeGreaterThan(0)
    expect(trailGlowAt(t, 6, 2)).toBeLessThan(1)
    expect(trailGlowAt(t, 15, 2)).toBe(0)
  })

  it('paints a continuous stroke along a fast movement', () => {
    const t = trail()
    stampPointerTrail(t, { x: 5, y: 25 }, { x: 195, y: 25 }, 15)
    for (let column = 0; column < 20; column++) {
      expect(trailGlowAt(t, column, 2)).toBeGreaterThan(0.5)
    }
  })

  it('never exceeds full brightness where the path crosses itself', () => {
    const t = trail()
    stampPointerTrail(t, { x: 5, y: 25 }, { x: 105, y: 25 }, 30)
    stampPointerTrail(t, { x: 105, y: 25 }, { x: 5, y: 25 }, 30)
    expect(Math.max(...t.glow)).toBeLessThanOrEqual(1)
  })

  it('ignores cells outside the grid', () => {
    const t = trail()
    expect(() => {
      stampPointerTrail(t, null, { x: -50, y: -50 }, 80)
    }).not.toThrow()
    expect(trailGlowAt(t, -1, 0)).toBe(0)
  })
})

describe('decayPointerTrail', () => {
  it('halves the glow every half-life, so the trail heals back over time', () => {
    const t = trail()
    stampPointerTrail(t, null, { x: 55, y: 25 }, 30)
    decayPointerTrail(t, 300, 300)
    expect(trailGlowAt(t, 5, 2)).toBeCloseTo(0.5)
    decayPointerTrail(t, 300, 300)
    expect(trailGlowAt(t, 5, 2)).toBeCloseTo(0.25)
  })

  it('snaps tiny leftovers to zero', () => {
    const t = trail()
    stampPointerTrail(t, null, { x: 55, y: 25 }, 30)
    decayPointerTrail(t, 10_000, 300)
    expect(t.glow.every((v) => v === 0)).toBe(true)
  })
})
