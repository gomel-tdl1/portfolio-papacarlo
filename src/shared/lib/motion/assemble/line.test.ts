import { describe, expect, it } from 'vitest'

import { advanceLine, fadeAboveLine } from './line'

describe('advanceLine', () => {
  it('moves towards the target at the given speed', () => {
    expect(advanceLine(0, 1000, 100, 1)).toBe(100)
  })

  it('stops at the target and waits there — the line catches up, it never overshoots', () => {
    expect(advanceLine(950, 1000, 100, 1)).toBe(1000)
    expect(advanceLine(1000, 1000, 100, 1)).toBe(1000)
  })

  it('never moves back up', () => {
    expect(advanceLine(500, 300, 100, 1)).toBe(500)
  })
})

describe('fadeAboveLine', () => {
  it('keeps glyphs below the line fully visible', () => {
    expect(fadeAboveLine(600, 500, 160)).toBe(1)
  })

  it('fades glyphs out over the given distance above the line', () => {
    expect(fadeAboveLine(420, 500, 160)).toBe(0.5)
    expect(fadeAboveLine(300, 500, 160)).toBe(0)
  })
})
