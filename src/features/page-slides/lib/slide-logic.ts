/** Marks a slide inside a deck; its value is the id used in the URL hash (`#work`). */
export const SLIDE_ATTR = 'data-slide'

/** Index of the slide that contains the element a `#hash` points to, or -1. */
export function slideIndexForHash(slides: readonly Element[], hash: string): number {
  const id = decodeURIComponent(hash.replace(/^#/, ''))
  if (!id) return -1
  return slides.findIndex(
    (slide) =>
      slide.getAttribute(SLIDE_ATTR) === id ||
      slide.querySelector(`[id="${CSS.escape(id)}"]`) !== null,
  )
}

/** Whether a slide still has room to scroll in a direction before the page should flip. */
export function canScrollWithin(
  box: Pick<HTMLElement, 'scrollTop' | 'scrollHeight' | 'clientHeight'>,
  direction: 1 | -1,
): boolean {
  const EDGE = 2
  return direction > 0
    ? box.scrollTop + box.clientHeight < box.scrollHeight - EDGE
    : box.scrollTop > EDGE
}

/** Wheel distance that counts as "flip the page"; trackpads send many small deltas. */
export const FLIP_DISTANCE = 60

/**
 * Accumulates wheel deltas of one gesture. Returns the flip direction once the gesture is
 * long enough, plus the new accumulated distance.
 */
export function wheelIntent(
  accumulated: number,
  deltaY: number,
): { flip: 1 | -1 | 0; total: number } {
  // A change of direction starts a new gesture.
  const total = Math.sign(deltaY) === Math.sign(accumulated) ? accumulated + deltaY : deltaY
  if (total >= FLIP_DISTANCE) return { flip: 1, total: 0 }
  if (total <= -FLIP_DISTANCE) return { flip: -1, total: 0 }
  return { flip: 0, total }
}

/** Keys that flip pages, mapped to a target relative to the current slide. */
export function keyIntent(
  event: Pick<KeyboardEvent, 'key' | 'shiftKey'>,
): 'next' | 'prev' | 'first' | 'last' | null {
  switch (event.key) {
    case 'ArrowDown':
    case 'PageDown':
      return 'next'
    case 'ArrowUp':
    case 'PageUp':
      return 'prev'
    case ' ':
      return event.shiftKey ? 'prev' : 'next'
    case 'Home':
      return 'first'
    case 'End':
      return 'last'
    default:
      return null
  }
}

/** Typing in a field must never flip the page. */
export const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

/** A modal (e.g. a screenshot viewer) owns the keyboard and wheel while it is open. */
export const isModalOpen = () => document.querySelector('dialog[open]') !== null
