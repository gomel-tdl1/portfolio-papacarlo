import { describe, expect, it } from 'vitest'

import { RAIN_CONFIG } from '../config/rain-config'
import { createPointerTrail, stampPointerTrail } from '../model/pointer-trail'
import { createRainGrid } from '../model/rain-grid'
import { renderRain } from './render-rain'

const palette = { base: { r: 154, g: 154, b: 154 }, accent: { r: 0, g: 255, b: 65 } }
const config = { ...RAIN_CONFIG, cellSize: 10, pointerRadius: 15 }

function fakeContext() {
  const glyphs: { text: string; x: number; y: number; fill: string }[] = []
  let cleared = 0
  const ctx = {
    font: '',
    fillStyle: '',
    textAlign: 'start' as CanvasTextAlign,
    textBaseline: 'alphabetic' as CanvasTextBaseline,
    clearRect: () => {
      cleared++
    },
    fillText(text: string, x: number, y: number) {
      glyphs.push({ text, x, y, fill: this.fillStyle })
    },
  }
  return { ctx, glyphs, cleared: () => cleared }
}

/** Two columns × five rows; heads parked off screen so only printed cells draw. */
const grid = () => {
  const g = createRainGrid(20, 50, config, () => 0.5)
  g.heads.fill(-5)
  return g
}

const options = (now: number, trail = createPointerTrail(20, 50, config.cellSize)) => ({
  now,
  width: 20,
  height: 50,
  fontFamily: 'monospace',
  trail,
  palette,
  config,
})

describe('renderRain', () => {
  it('starts every frame from a clean canvas, so glyphs never pile up', () => {
    const { ctx, cleared } = fakeContext()
    renderRain(ctx, grid(), options(0))
    expect(cleared()).toBe(1)
  })

  it('draws each printed cell exactly once at its grid position', () => {
    const { ctx, glyphs } = fakeContext()
    const g = grid()
    g.born[2 * 2 + 1] = 1000 // row 2, column 1
    g.glyph[2 * 2 + 1] = 1
    renderRain(ctx, g, options(1000))
    expect(glyphs).toHaveLength(1)
    expect(glyphs[0]).toMatchObject({ text: '1', x: 15, y: 25 })
    expect(glyphs[0]?.fill).toMatch(/^rgba\(154/)
  })

  it('stops drawing a cell once it has faded out', () => {
    const { ctx, glyphs } = fakeContext()
    const g = grid()
    g.born[0] = 0
    renderRain(ctx, g, options(60_000))
    expect(glyphs).toHaveLength(0)
  })

  it('draws the head at its sub-pixel position', () => {
    const { ctx, glyphs } = fakeContext()
    const g = grid()
    g.heads[0] = 1.5
    renderRain(ctx, g, options(0))
    expect(glyphs).toEqual([expect.objectContaining({ x: 5, y: 20 })])
  })

  it('turns glyphs in the mouse trail green and leaves the rest grey', () => {
    const { ctx, glyphs } = fakeContext()
    const g = grid()
    g.born[0] = 1000 // row 0, column 0 → (5, 5)
    g.born[4 * 2 + 1] = 1000 // row 4, column 1 → (15, 45)
    const trail = createPointerTrail(20, 50, config.cellSize)
    stampPointerTrail(trail, null, { x: 5, y: 5 }, config.pointerRadius)
    renderRain(ctx, g, options(1000, trail))
    expect(glyphs.find((c) => c.y === 5)?.fill).toMatch(/^rgba\(0,255,65,/)
    expect(glyphs.find((c) => c.y === 45)?.fill).toMatch(/^rgba\(154,154,154,/)
  })
})
