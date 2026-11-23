import { describe, expect, it } from 'vitest'

import type { AssembleTargets } from './cells'
import { buildCells } from './cells'
import { ASSEMBLE_CONFIG } from './config'
import type { AssembleFrame } from './render'
import { cellStartTime, drawAssemble } from './render'

const style = {
  fontFamily: 'monospace',
  colors: { accent: 'green', ink: 'white', steel: 'grey' },
}
const config = { ...ASSEMBLE_CONFIG, noiseChance: 0, flickerChance: 0 }

function fakeContext() {
  const glyphs: { y: number; fill: string }[] = []
  const rects: { y: number; fill: string }[] = []
  const ctx = {
    font: '',
    fillStyle: '',
    globalAlpha: 1,
    clearRect: () => undefined,
    fillRect(_x: number, y: number) {
      rects.push({ y, fill: this.fillStyle })
    },
    fillText(_t: string, _x: number, y: number) {
      glyphs.push({ y, fill: this.fillStyle })
    },
  }
  return { ctx, glyphs, rects }
}

const page: AssembleTargets = {
  width: 90,
  height: 2000,
  rects: [
    { left: 0, top: 0, right: 90, bottom: 14 },
    { left: 0, top: 1500, right: 90, bottom: 1514 },
  ],
  masks: [],
}

const frame = (overrides: Partial<AssembleFrame>): AssembleFrame => ({
  now: 10_000,
  bands: [{ from: 0, to: 900, time: 0, origin: 0 }],
  lineY: 0,
  viewTop: 0,
  viewHeight: 900,
  width: 90,
  height: 2000,
  left: 0,
  ...overrides,
})

describe('cellStartTime', () => {
  it('adds column delay and the fall from the wave origin to the band time', () => {
    const cells = buildCells(page, config, () => 0.5)
    const band = { from: 0, to: 900, time: 1000, origin: 0 }
    const expected = 1000 + cells.delay[0]! + 140 / cells.speed[0]!
    expect(cellStartTime(cells, 0, 140, band)).toBeCloseTo(expected)
  })
})

describe('drawAssemble', () => {
  const cells = buildCells(page, config, () => 0.5)

  it('draws settled content glyphs in white once they have landed', () => {
    const { ctx, glyphs } = fakeContext()
    drawAssemble(ctx, cells, frame({}), style, config)
    expect(glyphs.length).toBeGreaterThan(0)
    expect(glyphs.every((g) => g.fill === 'white')).toBe(true)
  })

  it('draws nothing below what has been scrolled into view', () => {
    const { ctx, glyphs } = fakeContext()
    drawAssemble(ctx, cells, frame({ viewTop: 1100, lineY: 1000 }), style, config)
    expect(glyphs).toHaveLength(0)
  })

  it('draws nothing before the first glyph lands', () => {
    const { ctx, glyphs } = fakeContext()
    drawAssemble(ctx, cells, frame({ now: 0 }), style, config)
    expect(glyphs).toHaveLength(0)
  })

  it('shows the scan line only while it sweeps', () => {
    const idle = fakeContext()
    drawAssemble(idle.ctx, cells, frame({ lineY: 0 }), style, config)
    expect(idle.rects).toHaveLength(0)

    const sweeping = fakeContext()
    drawAssemble(sweeping.ctx, cells, frame({ lineY: 400 }), style, config)
    expect(sweeping.rects).toEqual([{ y: 400, fill: 'green' }])
  })

  it('positions glyphs relative to the viewport', () => {
    const { ctx, glyphs } = fakeContext()
    const bands = [{ from: 0, to: 2000, time: 0, origin: 0 }]
    drawAssemble(ctx, cells, frame({ bands, viewTop: 1400 }), style, config)
    expect(glyphs.length).toBeGreaterThan(0)
    expect(glyphs.every((g) => g.y > 0 && g.y < 900)).toBe(true)
  })
})
