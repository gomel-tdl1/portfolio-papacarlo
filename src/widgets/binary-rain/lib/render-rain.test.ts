import { describe, expect, it } from 'vitest'

import { RAIN_CONFIG } from '../config/rain-config'
import { renderRainFrame } from './render-rain'

const palette = { base: { r: 154, g: 154, b: 154 }, accent: { r: 0, g: 255, b: 65 } }

function fakeContext() {
  const calls: { op: 'wash' | 'glyph'; fill: string; x?: number; y?: number }[] = []
  const ctx = {
    font: '',
    fillStyle: '',
    textAlign: 'start' as CanvasTextAlign,
    textBaseline: 'alphabetic' as CanvasTextBaseline,
    fillRect() {
      calls.push({ op: 'wash', fill: this.fillStyle })
    },
    fillText(_: string, x: number, y: number) {
      calls.push({ op: 'glyph', fill: this.fillStyle, x, y })
    },
  }
  return { ctx, calls }
}

const options = (pointer: { x: number; y: number } | null) => ({
  width: 28,
  height: 100,
  ground: { r: 0, g: 0, b: 0 },
  fontFamily: 'monospace',
  pointer,
  palette,
  config: { ...RAIN_CONFIG, printChance: 1, sparkChance: 0, pointerRadius: 20 },
  random: () => 0.3,
})

describe('renderRainFrame', () => {
  it('washes the previous frame with translucent ground before printing glyphs', () => {
    const { ctx, calls } = fakeContext()
    const state = { height: 100, heads: Float64Array.from([2, 3]) }
    renderRainFrame(ctx, state, 1, options(null))

    expect(calls[0]).toEqual({ op: 'wash', fill: 'rgba(0,0,0,0.120)' })
    expect(calls.filter((c) => c.op === 'glyph')).toHaveLength(2)
  })

  it('scales the wash with frame time so trails last the same at any refresh rate', () => {
    const { ctx, calls } = fakeContext()
    renderRainFrame(ctx, { height: 100, heads: new Float64Array() }, 0.25, options(null))
    const alpha = Number(/,([\d.]+)\)$/.exec(calls[0]!.fill)![1])
    expect(alpha).toBeCloseTo(1 - 0.88 ** 0.25, 3)
  })

  it('prints glyphs near the mouse in green and distant ones in grey', () => {
    const { ctx, calls } = fakeContext()
    const state = { height: 100, heads: Float64Array.from([2, 6]) }
    renderRainFrame(ctx, state, 1, options({ x: 7, y: 28 }))

    const [near, far] = calls.filter((c) => c.op === 'glyph')
    expect(near?.fill).toMatch(/^rgba\(0,255,65,/)
    expect(far?.fill).toMatch(/^rgba\(154,154,154,/)
  })
})
