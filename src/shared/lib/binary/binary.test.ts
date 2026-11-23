import { describe, expect, it } from 'vitest'

import { toBinaryBytes, toBinaryIndex, toCounter } from './binary'

describe('toBinaryIndex', () => {
  it.each([
    [1, '0001'],
    [2, '0010'],
    [7, '0111'],
    [10, '1010'],
  ])('formats %i as %s', (value, expected) => {
    expect(toBinaryIndex(value)).toBe(expected)
  })

  it('grows past the requested width instead of truncating', () => {
    expect(toBinaryIndex(17)).toBe('10001')
  })

  it('rejects negative and fractional values', () => {
    expect(() => toBinaryIndex(-1)).toThrow(RangeError)
    expect(() => toBinaryIndex(1.5)).toThrow(RangeError)
  })
})

describe('toCounter', () => {
  it('pads with a leading zero', () => {
    expect(toCounter(2)).toBe('02')
    expect(toCounter(12)).toBe('12')
  })
})

describe('toBinaryBytes', () => {
  it('encodes initials as bytes', () => {
    expect(toBinaryBytes('IT')).toBe('01001001 01010100')
  })
})
