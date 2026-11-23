import { describe, expect, it } from 'vitest'

import type { PrintedGlyph } from './rain-columns'
import { chanceOver, createRainColumns, stepRainColumns } from './rain-columns'

const config = {
  cellSize: 10,
  rowsPerTick: 0.5,
  printChance: 1,
  restartChance: 1,
  sparkChance: 0,
}

const always = () => 0
const never = () => 0.999

const collect = (fn: (print: (g: PrintedGlyph) => void) => void) => {
  const printed: PrintedGlyph[] = []
  fn((g) => printed.push(g))
  return printed
}

describe('chanceOver', () => {
  it('equals the per-tick chance for one tick and compounds over several', () => {
    expect(chanceOver(0.12, 1)).toBeCloseTo(0.12)
    expect(chanceOver(0.5, 2)).toBeCloseTo(0.75)
    expect(chanceOver(0.5, 0)).toBe(0)
  })
})

describe('createRainColumns', () => {
  it('creates one column per cell across the width', () => {
    expect(createRainColumns(95, 40, config).heads).toHaveLength(10)
    expect(createRainColumns(0, 0, config).heads).toHaveLength(0)
  })
})

describe('stepRainColumns', () => {
  it('slides each column by rowsPerTick × ticks — fractional steps keep the fall smooth', () => {
    const state = { height: 1000, heads: Float64Array.from([2, 5]) }
    stepRainColumns(state, 0.25, config, () => undefined, never)
    expect(Array.from(state.heads)).toEqual([2.125, 5.125])
  })

  it('prints a glyph at the column centre and current head height', () => {
    const state = { height: 1000, heads: Float64Array.from([2, 5]) }
    const printed = collect((print) => {
      stepRainColumns(state, 1, config, print, always)
    })
    expect(printed.map(({ x, y }) => [x, y])).toEqual([
      [5, 20],
      [15, 50],
    ])
  })

  it('does not print while a column is still above the screen', () => {
    const state = { height: 1000, heads: Float64Array.from([-3]) }
    const printed = collect((print) => {
      stepRainColumns(state, 1, config, print, always)
    })
    expect(printed).toHaveLength(0)
  })

  it('restarts a column at the top once it has passed the bottom', () => {
    const state = { height: 100, heads: Float64Array.from([10.8, 3]) }
    stepRainColumns(state, 1, config, () => undefined, always)
    expect(Array.from(state.heads)).toEqual([0, 3.5])
  })

  it('marks sparks at the configured rate', () => {
    const state = { height: 1000, heads: Float64Array.from([1]) }
    const printed = collect((print) => {
      stepRainColumns(state, 1, { ...config, sparkChance: 1 }, print, always)
    })
    expect(printed[0]?.spark).toBe(true)
  })
})
