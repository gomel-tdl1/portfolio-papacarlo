import { describe, expect, it } from 'vitest'

import type { Band } from './bands'
import { bandAt, extendBands, readyFrontier } from './bands'

describe('extendBands', () => {
  it('opens the first band from the top of the page to the bottom of the screen', () => {
    const bands: Band[] = []
    extendBands(bands, 900, 1000, 0, 50)
    expect(bands).toEqual([{ from: 0, to: 900, time: 1000, origin: 0 }])
  })

  it('adds a new band below when the visitor scrolls further', () => {
    const bands: Band[] = []
    extendBands(bands, 900, 0, 0, 50)
    extendBands(bands, 1200, 500, 300, 50)
    expect(bands[1]).toEqual({ from: 900, to: 1200, time: 500, origin: 900 })
  })

  it('never shrinks: scrolling back up changes nothing', () => {
    const bands: Band[] = []
    extendBands(bands, 900, 0, 0, 50)
    extendBands(bands, 400, 500, 0, 50)
    expect(bands).toHaveLength(1)
    expect(bands[0]?.to).toBe(900)
  })

  it('merges frames of one continuous scroll into a single band', () => {
    const bands: Band[] = []
    extendBands(bands, 900, 0, 0, 50)
    extendBands(bands, 950, 500, 50, 50)
    extendBands(bands, 990, 520, 90, 50)
    expect(bands).toHaveLength(2)
    expect(bands[1]).toMatchObject({ from: 900, to: 990, time: 500 })
  })

  it('starts the wave at the viewport top after a long jump down', () => {
    const bands: Band[] = []
    extendBands(bands, 900, 0, 0, 50)
    extendBands(bands, 5900, 500, 5000, 50)
    expect(bands[1]?.origin).toBe(5000)
  })
})

describe('bandAt', () => {
  const bands: Band[] = [
    { from: 0, to: 900, time: 0, origin: 0 },
    { from: 900, to: 1500, time: 100, origin: 900 },
    { from: 1500, to: 1600, time: 200, origin: 1500 },
  ]

  it('finds the band containing a point', () => {
    expect(bandAt(bands, 0)?.time).toBe(0)
    expect(bandAt(bands, 900)?.time).toBe(100)
    expect(bandAt(bands, 1599)?.time).toBe(200)
  })

  it('returns undefined below everything seen so far', () => {
    expect(bandAt(bands, 1600)).toBeUndefined()
    expect(bandAt([], 0)).toBeUndefined()
  })
})

describe('readyFrontier', () => {
  const bands: Band[] = [
    { from: 0, to: 900, time: 0, origin: 0 },
    { from: 900, to: 1500, time: 1000, origin: 900 },
  ]

  it('is 0 until the first band has had time to assemble', () => {
    expect(readyFrontier(bands, 1499, 1500)).toBe(0)
  })

  it('lets the line in only after the reveal delay of each band', () => {
    expect(readyFrontier(bands, 1500, 1500)).toBe(900)
    expect(readyFrontier(bands, 2500, 1500)).toBe(1500)
  })
})
