import { describe, expect, it } from 'vitest'

import { RAIN_CONFIG } from '../config/rain-config'
import { chanceOver, createRainGrid, fadeAfter, stepRainGrid } from './rain-grid'

const config = {
  ...RAIN_CONFIG,
  cellSize: 10,
  rowsPerTick: 1,
  tickMs: 100,
  printChance: 1,
  restartChance: 1,
  sparkChance: 0,
}
const always = () => 0

/** One column, ten rows, head at the given row. */
const gridWithHead = (head: number) => {
  const grid = createRainGrid(10, 100, config, always)
  grid.heads[0] = head
  return grid
}

describe('chanceOver', () => {
  it('equals the per-tick chance for one tick and compounds over several', () => {
    expect(chanceOver(0.12, 1)).toBeCloseTo(0.12)
    expect(chanceOver(0.5, 2)).toBeCloseTo(0.75)
  })
})

describe('createRainGrid', () => {
  it('covers the viewport with an empty grid', () => {
    const grid = createRainGrid(95, 41, config)
    expect(grid.columns).toBe(10)
    expect(grid.rows).toBe(5)
    expect(grid.born.every((t) => t === Number.NEGATIVE_INFINITY)).toBe(true)
  })
})

describe('stepRainGrid', () => {
  it('moves the head smoothly, by fractions of a row', () => {
    const grid = gridWithHead(2)
    stepRainGrid(grid, 0, 25, config)
    expect(grid.heads[0]).toBe(2.25)
  })

  it('prints into each row the head has fully passed — one glyph per cell', () => {
    const grid = gridWithHead(2.5)
    stepRainGrid(grid, 1000, 200, config, always) // head 2.5 → 4.5: passes rows 2 and 3
    const printed = Array.from(grid.born, (t, row) => (t === 1000 ? row : -1)).filter((r) => r >= 0)
    expect(printed).toEqual([2, 3])
  })

  it('replaces an old glyph instead of stacking on it', () => {
    const grid = gridWithHead(3)
    grid.born[3] = 0
    grid.glyph[3] = 1
    grid.headGlyph[0] = 0
    stepRainGrid(grid, 500, 100, config, always)
    expect(grid.born[3]).toBe(500)
    expect(grid.glyph[3]).toBe(0)
  })

  it('skips cells when the print roll fails, leaving gaps in the trail', () => {
    const grid = gridWithHead(0)
    stepRainGrid(grid, 1, 500, { ...config, printChance: 0 }, always)
    expect(grid.born.every((t) => t === Number.NEGATIVE_INFINITY)).toBe(true)
  })

  it('restarts a column at the top once it has run off the bottom', () => {
    const grid = gridWithHead(9.5)
    stepRainGrid(grid, 0, 100, config, always)
    expect(grid.heads[0]).toBe(0)
  })

  it('marks sparks at the configured rate', () => {
    const grid = gridWithHead(1)
    stepRainGrid(grid, 0, 100, { ...config, sparkChance: 1 }, always)
    expect(grid.spark[1]).toBe(1)
  })
})

describe('fadeAfter', () => {
  it('starts at full brightness and loses fadePerTick each tick', () => {
    expect(fadeAfter(0, config)).toBe(1)
    expect(fadeAfter(100, config)).toBeCloseTo(1 - config.fadePerTick)
    expect(fadeAfter(200, config)).toBeCloseTo((1 - config.fadePerTick) ** 2)
  })

  it('is 0 for cells that were never printed', () => {
    expect(fadeAfter(Number.POSITIVE_INFINITY, config)).toBe(0)
  })
})
