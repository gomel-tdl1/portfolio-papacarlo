import { describe, expect, it } from 'vitest'

import { countAt, splitNumber } from './count-up'

describe('splitNumber', () => {
  it('finds the number inside a fact', () => {
    expect(splitNumber('7 years')).toEqual({ before: '', value: 7, after: ' years' })
    expect(splitNumber('3 years leading')).toEqual({
      before: '',
      value: 3,
      after: ' years leading',
    })
    expect(splitNumber('Top 10')).toEqual({ before: 'Top ', value: 10, after: '' })
  })

  it('returns null for text without a number', () => {
    expect(splitNumber('Multichain')).toBeNull()
  })
})

describe('countAt', () => {
  it('starts at zero, ends at the value and front-loads the motion', () => {
    expect(countAt(100, 0, 900)).toBe(0)
    expect(countAt(100, 900, 900)).toBe(100)
    expect(countAt(100, 2000, 900)).toBe(100)
    expect(countAt(100, 300, 900)).toBeGreaterThan(80)
  })
})
