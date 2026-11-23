import { describe, expect, it } from 'vitest'

import { hexToRgb, mixRgb, toRgba } from './color'

describe('hexToRgb', () => {
  it('parses six-digit hex with or without #', () => {
    expect(hexToRgb('#00FF41')).toEqual({ r: 0, g: 255, b: 65 })
    expect(hexToRgb('9a9a9a')).toEqual({ r: 154, g: 154, b: 154 })
  })

  it('expands three-digit hex', () => {
    expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 })
  })

  it('tolerates whitespace from getComputedStyle', () => {
    expect(hexToRgb('  #000000 ')).toEqual({ r: 0, g: 0, b: 0 })
  })

  it('rejects anything that is not hex', () => {
    expect(() => hexToRgb('green')).toThrow(TypeError)
  })
})

describe('mixRgb', () => {
  const black = { r: 0, g: 0, b: 0 }
  const white = { r: 255, g: 255, b: 255 }

  it('returns the endpoints at 0 and 1', () => {
    expect(mixRgb(black, white, 0)).toEqual(black)
    expect(mixRgb(black, white, 1)).toEqual(white)
  })

  it('blends in between and clamps out-of-range amounts', () => {
    expect(mixRgb(black, white, 0.5)).toEqual({ r: 128, g: 128, b: 128 })
    expect(mixRgb(black, white, 3)).toEqual(white)
  })
})

describe('toRgba', () => {
  it('serialises with a clamped alpha', () => {
    expect(toRgba({ r: 1, g: 2, b: 3 }, 0.5)).toBe('rgba(1,2,3,0.500)')
    expect(toRgba({ r: 1, g: 2, b: 3 }, 2)).toBe('rgba(1,2,3,1.000)')
  })
})
