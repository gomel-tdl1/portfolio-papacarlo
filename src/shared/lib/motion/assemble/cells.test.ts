import { describe, expect, it } from 'vitest'

import type { AssembleTargets } from './cells'
import { buildCells, lowerBound } from './cells'
import { ASSEMBLE_CONFIG } from './config'

const config = {
  ...ASSEMBLE_CONFIG,
  cell: { width: 10, height: 10 },
  fine: { width: 5, height: 5 },
}
const noNoise = { ...config, noiseChance: 0 }
const fixed = () => 0.5

const targets = (overrides: Partial<AssembleTargets> = {}): AssembleTargets => ({
  width: 100,
  height: 100,
  rects: [],
  masks: [],
  ...overrides,
})

describe('buildCells', () => {
  it('fills a text rect with solid cells and leaves the rest empty without noise', () => {
    const cells = buildCells(
      targets({ rects: [{ left: 0, top: 0, right: 30, bottom: 10 }] }),
      noNoise,
      fixed,
    )
    expect(cells.coarse.count).toBe(3)
    expect(Array.from(cells.coarse.x)).toEqual([0, 10, 20])
    expect(Array.from(cells.coarse.inside)).toEqual([1, 1, 1])
  })

  it('scatters noise cells over empty space', () => {
    const cells = buildCells(targets(), { ...config, noiseChance: 1 }, fixed)
    expect(cells.coarse.count).toBe(100)
    expect(cells.coarse.inside.every((v) => v === 0)).toBe(true)
  })

  it('traces large text on the fine grid instead of the coarse one', () => {
    const rect = { left: 0, top: 0, right: 20, bottom: 10 }
    const cells = buildCells(
      targets({ rects: [rect], masks: [{ rect, hit: (x) => x < 10 }] }),
      noNoise,
      fixed,
    )
    expect(cells.coarse.count).toBe(0)
    expect(cells.fine.count).toBe(4) // 2 columns hit × 2 rows of 5 px
    expect(cells.fine.inside.every((v) => v === 1)).toBe(true)
  })

  it('keeps every layer sorted by y for fast visible-range lookups', () => {
    const cells = buildCells(
      targets({
        masks: [
          { rect: { left: 0, top: 50, right: 10, bottom: 60 }, hit: () => true },
          { rect: { left: 50, top: 0, right: 60, bottom: 10 }, hit: () => true },
        ],
      }),
      noNoise,
      fixed,
    )
    const ys = Array.from(cells.fine.y)
    expect(ys).toEqual([...ys].sort((a, b) => a - b))
  })

  it('gives each column its own delay and speed within the configured ranges', () => {
    const cells = buildCells(targets(), noNoise)
    expect(cells.delay).toHaveLength(10)
    for (const d of cells.delay) expect(d).toBeLessThanOrEqual(config.columnDelayMs)
    for (const s of cells.speed) {
      expect(s).toBeGreaterThanOrEqual(config.columnSpeed[0])
      expect(s).toBeLessThanOrEqual(config.columnSpeed[1])
    }
  })
})

describe('lowerBound', () => {
  it('finds the first index at or above a value', () => {
    const ys = Float32Array.from([10, 20, 20, 30])
    expect(lowerBound(ys, 4, 5)).toBe(0)
    expect(lowerBound(ys, 4, 20)).toBe(1)
    expect(lowerBound(ys, 4, 25)).toBe(3)
    expect(lowerBound(ys, 4, 99)).toBe(4)
  })
})
