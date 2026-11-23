import { describe, expect, it } from 'vitest'

import { fadeAboveLine, lineAt, lineFinished } from './line'

const config = { holdMs: 1500, sweepMs: 1000, fadeAboveLinePx: 100 }

describe('lineAt', () => {
  it('waits while the glyphs assemble', () => {
    expect(lineAt(0, 900, config)).toBe(0)
    expect(lineAt(1500, 900, config)).toBe(0)
  })

  it('sweeps the element and the fade zone in sweepMs', () => {
    expect(lineAt(2000, 900, config)).toBe(500)
    expect(lineAt(2500, 900, config)).toBe(1000)
  })

  it('stops at the end instead of overshooting', () => {
    expect(lineAt(9000, 900, config)).toBe(1000)
    expect(lineFinished(lineAt(9000, 900, config), 900, 100)).toBe(true)
    expect(lineFinished(lineAt(2400, 900, config), 900, 100)).toBe(false)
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
