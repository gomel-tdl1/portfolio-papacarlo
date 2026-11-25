export interface CarouselMetrics {
  scrollLeft: number
  clientWidth: number
  scrollWidth: number
  /** Card width + gap, px. */
  step: number
  count: number
}

export interface CarouselState {
  /** Index of the first fully visible card. */
  first: number
  /** How many cards fit in the viewport. */
  visible: number
  atStart: boolean
  atEnd: boolean
}

const EDGE_PX = 2

/** Derives what the visitor sees from the scroller's measurements. */
export function carouselState(m: CarouselMetrics): CarouselState {
  if (m.step <= 0 || m.count === 0)
    return { first: 0, visible: m.count, atStart: true, atEnd: true }
  const visible = Math.max(1, Math.min(m.count, Math.floor((m.clientWidth + EDGE_PX) / m.step)))
  const atEnd = m.scrollLeft + m.clientWidth >= m.scrollWidth - EDGE_PX
  // At the end the last card is in view even when a fraction of a card is left over on
  // the left, which rounding would otherwise count as the first one.
  const first = atEnd
    ? m.count - visible
    : Math.min(Math.max(0, Math.round(m.scrollLeft / m.step)), m.count - visible)
  return { first, visible, atStart: m.scrollLeft <= EDGE_PX, atEnd }
}
