import { describe, expect, it } from 'vitest'

import {
  canScrollWithin,
  FLIP_DISTANCE,
  keyIntent,
  slideIndexForHash,
  wheelIntent,
} from './slide-logic'

describe('slideIndexForHash', () => {
  document.body.innerHTML = `
    <div data-slide="intro"><section id="top"></section></div>
    <div data-slide="work"><section id="highlights"></section></div>`
  const slides = Array.from(document.querySelectorAll('[data-slide]'))

  it('finds the slide holding the anchor, or the slide itself', () => {
    expect(slideIndexForHash(slides, '#work')).toBe(1)
    expect(slideIndexForHash(slides, '#highlights')).toBe(1)
    expect(slideIndexForHash(slides, '#top')).toBe(0)
    expect(slideIndexForHash(slides, '#intro')).toBe(0)
  })

  it('returns -1 for no hash or an unknown one', () => {
    expect(slideIndexForHash(slides, '')).toBe(-1)
    expect(slideIndexForHash(slides, '#nope')).toBe(-1)
  })
})

describe('canScrollWithin', () => {
  const box = (scrollTop: number) => ({ scrollTop, scrollHeight: 2000, clientHeight: 800 })

  it('lets a tall slide scroll before flipping', () => {
    expect(canScrollWithin(box(0), 1)).toBe(true)
    expect(canScrollWithin(box(0), -1)).toBe(false)
    expect(canScrollWithin(box(1200), 1)).toBe(false)
    expect(canScrollWithin(box(1200), -1)).toBe(true)
  })

  it('never scrolls a slide that fits the screen', () => {
    const fits = { scrollTop: 0, scrollHeight: 800, clientHeight: 800 }
    expect(canScrollWithin(fits, 1)).toBe(false)
  })
})

describe('wheelIntent', () => {
  it('flips once a gesture travels far enough', () => {
    let total = 0
    let flip = 0
    for (let i = 0; i < 10 && !flip; i++) ({ flip, total } = wheelIntent(total, 10))
    expect(flip).toBe(1)
    expect(wheelIntent(0, -FLIP_DISTANCE).flip).toBe(-1)
  })

  it('restarts the gesture when the direction changes', () => {
    expect(wheelIntent(50, -10)).toEqual({ flip: 0, total: -10 })
  })
})

describe('keyIntent', () => {
  it('maps paging keys and ignores the rest', () => {
    expect(keyIntent({ key: 'PageDown', shiftKey: false })).toBe('next')
    expect(keyIntent({ key: ' ', shiftKey: true })).toBe('prev')
    expect(keyIntent({ key: 'End', shiftKey: false })).toBe('last')
    expect(keyIntent({ key: 'a', shiftKey: false })).toBeNull()
  })
})
