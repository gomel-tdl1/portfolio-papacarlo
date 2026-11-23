import { describe, expect, it } from 'vitest'

import { createRainField, sparkLevel, stepRainField, trailIntensity } from './rain-field'

const config = {
  cellSize: 10,
  speed: [5, 5] as const,
  trail: [4, 4] as const,
  respawnGap: 1,
  spark: { perSecond: 0, duration: 0.5 },
  flickerPerSecond: 0,
}

/** Deterministic pseudo-random sequence for reproducible tests. */
const seeded = (seed = 1) => {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

describe('createRainField', () => {
  it('puts one drop in every column covering the viewport', () => {
    const field = createRainField(95, 41, config, seeded())
    expect(field.columns).toBe(10)
    expect(field.rows).toBe(5)
    expect(field.drops).toHaveLength(10)
  })

  it('gives every drop a binary tail of the configured length', () => {
    const field = createRainField(200, 200, config, seeded())
    for (const drop of field.drops) {
      expect(drop.glyphs).toHaveLength(4)
      expect(drop.glyphs.every((g) => g === 0 || g === 1)).toBe(true)
    }
  })

  it('starts drops on screen so the first frame is not empty', () => {
    const field = createRainField(200, 200, config, seeded())
    expect(field.drops.every((d) => d.head >= 0)).toBe(true)
  })

  it('handles a zero-sized viewport', () => {
    expect(createRainField(0, 0, config, seeded()).drops).toHaveLength(0)
  })
})

describe('stepRainField', () => {
  it('moves drops continuously by speed × dt, not in whole rows', () => {
    const field = createRainField(10, 100, config, seeded())
    const before = field.drops[0]!.head
    stepRainField(field, 0.016, config, seeded())
    expect(field.drops[0]!.head).toBeCloseTo(before + 0.08)
  })

  it('respawns a drop just above the screen once its tail has left the bottom', () => {
    const field = createRainField(10, 100, config, seeded())
    field.drops[0]!.head = field.rows + 4.5
    stepRainField(field, 0.01, config, seeded())
    const head = field.drops[0]!.head
    expect(head).toBeLessThanOrEqual(0)
    expect(head).toBeGreaterThanOrEqual(-field.rows * config.respawnGap)
  })

  it('flickers glyphs within a drop', () => {
    const field = createRainField(10, 100, { ...config, trail: [40, 40] }, seeded())
    field.drops[0]!.head = 1
    const before = Uint8Array.from(field.drops[0]!.glyphs)
    stepRainField(field, 0.1, { ...config, trail: [40, 40], flickerPerSecond: 2 }, seeded(7))
    const after = field.drops[0]!.glyphs
    expect(after.some((g, i) => g !== before[i])).toBe(true)
  })
})

describe('trailIntensity', () => {
  it('is brightest at the head and fades along the tail', () => {
    expect(trailIntensity(0, 4)).toBe(1)
    expect(trailIntensity(2, 4)).toBe(0.5)
    expect(trailIntensity(3, 4)).toBe(0.25)
  })

  it('is zero outside the tail', () => {
    expect(trailIntensity(-1, 4)).toBe(0)
    expect(trailIntensity(4, 4)).toBe(0)
  })
})

describe('sparks', () => {
  it('start rarely, last the configured duration and then end', () => {
    const sparky = { ...config, spark: { perSecond: 1000, duration: 0.5 } }
    const field = createRainField(10, 1000, sparky, seeded())
    expect(field.drops[0]!.spark).toBe(0)

    stepRainField(field, 0.1, sparky, seeded())
    expect(field.drops[0]!.spark).toBe(0.5)

    stepRainField(field, 0.3, { ...sparky, spark: { perSecond: 0, duration: 0.5 } }, seeded())
    expect(field.drops[0]!.spark).toBeCloseTo(0.2)

    stepRainField(field, 0.3, { ...sparky, spark: { perSecond: 0, duration: 0.5 } }, seeded())
    expect(field.drops[0]!.spark).toBe(0)
  })

  it('never start when the rate is zero', () => {
    const field = createRainField(100, 100, config, seeded())
    for (let i = 0; i < 100; i++) stepRainField(field, 0.1, config, seeded(i + 2))
    expect(field.drops.every((d) => d.spark === 0)).toBe(true)
  })

  it('report a level that fades from 1 to 0', () => {
    expect(sparkLevel({ spark: 0.5 }, 0.5)).toBe(1)
    expect(sparkLevel({ spark: 0.25 }, 0.5)).toBe(0.5)
    expect(sparkLevel({ spark: 0 }, 0.5)).toBe(0)
    expect(sparkLevel({ spark: 1 }, 0)).toBe(0)
  })
})
