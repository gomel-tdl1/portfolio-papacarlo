import { describe, expect, it } from 'vitest'

import { RAIN_CONFIG } from '../config/rain-config'
import type { RainField } from '../model/rain-field'
import { renderRain } from './render-rain'

const palette = { base: { r: 154, g: 154, b: 154 }, accent: { r: 0, g: 255, b: 65 } }

function fakeContext() {
  const glyphs: { text: string; x: number; y: number; fill: string }[] = []
  const ctx = {
    font: '',
    fillStyle: '',
    textAlign: 'start' as CanvasTextAlign,
    textBaseline: 'alphabetic' as CanvasTextBaseline,
    clearRect: () => undefined,
    fillText(text: string, x: number, y: number) {
      glyphs.push({ text, x, y, fill: this.fillStyle })
    },
  }
  return { ctx, glyphs }
}

/** Two columns with 3-glyph drops whose heads are half-way into row 2. */
const field = (): RainField => ({
  columns: 2,
  rows: 5,
  drops: [
    { head: 2.5, speed: 1, glyphs: Uint8Array.from([1, 0, 1]), spark: 0 },
    { head: 2.5, speed: 1, glyphs: Uint8Array.from([0, 1, 1]), spark: 0 },
  ],
})

const options = (pointer: { x: number; y: number } | null) => ({
  width: 32,
  height: 80,
  fontFamily: 'monospace',
  pointer,
  palette,
  config: { ...RAIN_CONFIG, cellSize: 16, pointerRadius: 20 },
})

describe('renderRain', () => {
  it('draws each drop head-first at fractional positions', () => {
    const { ctx, glyphs } = fakeContext()
    renderRain(ctx, field(), options(null))

    const first = glyphs.filter((g) => g.x === 8)
    expect(first.map((g) => g.text)).toEqual(['1', '0', '1'])
    // head at row 2.5 → y = 2.5 × 16 + 8; each following glyph one row higher
    expect(first.map((g) => g.y)).toEqual([48, 32, 16])
    expect(glyphs.every((g) => g.fill.startsWith('rgba(154,154,154'))).toBe(true)
  })

  it('skips the part of a tail that is still above the screen', () => {
    const { ctx, glyphs } = fakeContext()
    const f = field()
    f.drops = [{ head: 0, speed: 1, glyphs: Uint8Array.from([1, 1, 1, 1]), spark: 0 }]
    renderRain(ctx, f, options(null))
    // head at y = 8, the next glyph half-visible at y = -8, the rest fully above the edge
    expect(glyphs.map((g) => g.y)).toEqual([8, -8])
  })

  it('tints glyphs near the mouse green and leaves distant ones grey', () => {
    const { ctx, glyphs } = fakeContext()
    renderRain(ctx, field(), options({ x: 8, y: 48 }))

    const underPointer = glyphs.find((g) => g.x === 8 && g.y === 48)
    const farAway = glyphs.find((g) => g.x === 24 && g.y === 16)
    expect(underPointer?.fill).toMatch(/^rgba\(0,255,65,/)
    expect(farAway?.fill).toMatch(/^rgba\(154,154,154,/)
  })
})

describe('renderRain sparks', () => {
  it('draws a sparking head green and its tail grey', () => {
    const { ctx, glyphs } = fakeContext()
    const f = field()
    f.drops[0]!.spark = RAIN_CONFIG.spark.duration
    renderRain(ctx, f, options(null))

    const [head, ...tail] = glyphs.filter((g) => g.x === 8)
    expect(head?.fill).toMatch(/^rgba\(0,255,65,/)
    expect(tail.every((g) => g.fill.startsWith('rgba(154,154,154'))).toBe(true)
  })
})
