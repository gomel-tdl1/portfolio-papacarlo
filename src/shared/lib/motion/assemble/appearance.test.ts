import { describe, expect, it } from 'vitest'

import { glyphAppearance } from './appearance'
import { ASSEMBLE_CONFIG } from './config'

const look = (age: number, inside: boolean) => glyphAppearance(age, inside, ASSEMBLE_CONFIG)

describe('glyphAppearance', () => {
  it('is invisible before the glyph lands', () => {
    expect(look(-1, true)).toBeNull()
  })

  it('flashes green for the first 80 ms after landing', () => {
    expect(look(0, true)).toEqual({ tone: 'accent', alpha: 1 })
    expect(look(79, false)).toEqual({ tone: 'accent', alpha: 1 })
  })

  it('settles into solid white inside the content', () => {
    expect(look(80, true)?.tone).toBe('ink')
    expect(look(90, true)?.alpha).toBeCloseTo(0.5)
    expect(look(10_000, true)?.alpha).toBe(ASSEMBLE_CONFIG.ink.max)
  })

  it('fades away as grey noise outside the content', () => {
    expect(look(100, false)?.tone).toBe('steel')
    expect(look(100, false)!.alpha).toBeLessThan(ASSEMBLE_CONFIG.noise.from)
    expect(look(600, false)).toBeNull()
  })
})
