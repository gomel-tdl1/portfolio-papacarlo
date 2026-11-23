import { describe, expect, it } from 'vitest'

import { scramble } from './scramble'

describe('scramble', () => {
  it('reveals characters left to right and fills the rest with 0/1', () => {
    expect(scramble('Hello', 2, () => 0)).toBe('He000')
    expect(scramble('Hello', 2, () => 0.9)).toBe('He111')
  })

  it('keeps spaces so word shapes stay readable', () => {
    expect(scramble('a b c', 0, () => 0)).toBe('0 0 0')
  })

  it('returns the text unchanged once fully revealed', () => {
    expect(scramble('Done', 4)).toBe('Done')
  })
})
