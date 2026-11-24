import { describe, expect, it } from 'vitest'

import { ASSEMBLE_CONFIG } from './config'
import { dissolveDuration, dissolveGlyph } from './dissolve'

const { dissolve } = ASSEMBLE_CONFIG
const look = (age: number, inside = true) => dissolveGlyph(age, inside, ASSEMBLE_CONFIG)

describe('dissolveGlyph', () => {
  it('first replaces the content with solid glyphs that hold still', () => {
    expect(look(-50)).toEqual({ tone: 'ink', alpha: dissolve.alpha, dy: 0 })
  })

  it('then falls faster and faster while fading', () => {
    const early = look(50)!
    const late = look(200)!
    expect(late.dy).toBeGreaterThan(early.dy * 4)
    expect(late.alpha).toBeLessThan(early.alpha)
    expect(late.tone).toBe('steel')
  })

  it('is gone after fadeMs', () => {
    expect(look(dissolve.fadeMs)).toBeNull()
  })

  it('keeps background noise much dimmer than content', () => {
    expect(look(-1, false)!.alpha).toBeLessThan(look(-1, true)!.alpha / 2)
  })
})

describe('dissolveDuration', () => {
  it('covers the slowest column', () => {
    expect(dissolveDuration(ASSEMBLE_CONFIG)).toBe(dissolve.columnDelayMs + dissolve.fadeMs)
  })
})
