import { describe, expect, it } from 'vitest'

import { carouselState } from './carousel-state'

// Five 400 px cards with a 16 px gap in a 1312 px viewport: three fit.
const base = { clientWidth: 1312, scrollWidth: 5 * 416 - 16, step: 416, count: 5 }

describe('carouselState', () => {
  it('starts at the first card with three visible', () => {
    expect(carouselState({ ...base, scrollLeft: 0 })).toEqual({
      first: 0,
      visible: 3,
      atStart: true,
      atEnd: false,
    })
  })

  it('tracks the first visible card while scrolling', () => {
    expect(carouselState({ ...base, scrollLeft: 416 }).first).toBe(1)
    expect(carouselState({ ...base, scrollLeft: 600 }).first).toBe(1)
  })

  it('knows when it has reached the end', () => {
    const end = carouselState({ ...base, scrollLeft: base.scrollWidth - base.clientWidth })
    expect(end).toMatchObject({ first: 2, atEnd: true, atStart: false })
  })

  it('lights the last card at the end when the viewport holds a fraction of a card more', () => {
    // 3.6 cards fit: at the end, rounding the scroll offset would point one card too early.
    const wide = { ...base, count: 9, scrollWidth: 9 * 416 - 16, clientWidth: 1498 }
    const end = carouselState({ ...wide, scrollLeft: wide.scrollWidth - wide.clientWidth })
    expect(end.first + end.visible).toBe(9)
  })

  it('shows one card on narrow screens', () => {
    expect(carouselState({ ...base, clientWidth: 343, scrollLeft: 0 }).visible).toBe(1)
  })

  it('handles an empty carousel', () => {
    expect(carouselState({ ...base, count: 0, scrollLeft: 0 })).toMatchObject({
      atStart: true,
      atEnd: true,
    })
  })
})
