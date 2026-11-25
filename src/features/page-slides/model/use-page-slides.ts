import type { RefObject } from 'react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { prefersReducedMotion } from '@/shared/lib/media'
import {
  ASSEMBLE_TRANSITION_CONFIG,
  assembleElement,
  dissolveElement,
  isMotionBusy,
  withMotion,
} from '@/shared/lib/motion'

import {
  canScrollWithin,
  isModalOpen,
  isTypingTarget,
  keyIntent,
  SLIDE_ATTR,
  slideIndexForHash,
  wheelIntent,
} from '../lib/slide-logic'

/** Attribute on the deck while slide mode is on (set after hydration only). */
export const SLIDES_ON_ATTR = 'data-slides-on'
const ACTIVE_ATTR = 'data-active'
/** Trackpads keep sending wheel events after a flip; ignore them for this long. */
const WHEEL_COOLDOWN_MS = 600
const SWIPE_DISTANCE = 60

const slidesOf = (deck: HTMLElement) =>
  Array.from(deck.querySelectorAll<HTMLElement>(`[${SLIDE_ATTR}]`))

/** Shows one slide and takes the others out of view and out of the tab order. */
function showSlide(slides: readonly HTMLElement[], index: number) {
  slides.forEach((slide, i) => {
    const active = i === index
    slide.toggleAttribute(ACTIVE_ATTR, active)
    slide.toggleAttribute('inert', !active)
  })
}

/**
 * Turns a page of full-screen sections into slides. Wheel, keys, swipes and in-page links
 * flip between them; each flip dissolves the current slide into 0/1 and assembles the next.
 * A slide taller than the screen scrolls inside first and flips at its edge.
 * Without JS the sections simply stack and scroll.
 */
export function usePageSlides(deckRef: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)

  const goTo = useCallback(
    (target: number) => {
      const deck = deckRef.current
      if (!deck || isMotionBusy()) return
      const slides = slidesOf(deck)
      const index = Math.max(0, Math.min(slides.length - 1, target))
      const from = slides[activeRef.current]
      const to = slides[index]
      if (!from || !to || index === activeRef.current) return

      const swap = () => {
        showSlide(slides, index)
        to.scrollTop = 0
        activeRef.current = index
        setActive(index)
        history.replaceState(history.state, '', `#${to.getAttribute(SLIDE_ATTR) ?? ''}`)
      }

      if (prefersReducedMotion()) {
        swap()
        return
      }
      void withMotion(async () => {
        await dissolveElement(from, ASSEMBLE_TRANSITION_CONFIG).finished
        swap()
        from.style.clipPath = ''
        await assembleElement(to, ASSEMBLE_TRANSITION_CONFIG).finished
      })
    },
    [deckRef],
  )

  // Slide mode on (before paint), starting at the slide the URL points to.
  useLayoutEffect(() => {
    const deck = deckRef.current
    if (!deck) return
    const slides = slidesOf(deck)
    const start = Math.max(0, slideIndexForHash(slides, window.location.hash))
    deck.setAttribute(SLIDES_ON_ATTR, '')
    showSlide(slides, start)
    activeRef.current = start
    setActive(start)
    window.scrollTo(0, 0)
    return () => {
      deck.removeAttribute(SLIDES_ON_ATTR)
      for (const slide of slides) {
        slide.removeAttribute(ACTIVE_ATTR)
        slide.removeAttribute('inert')
      }
    }
  }, [deckRef])

  // Input: wheel, keys, swipes, in-page links and back/forward.
  useEffect(() => {
    const deck = deckRef.current
    if (!deck) return
    const current = () => slidesOf(deck)[activeRef.current]
    const step = (direction: 1 | -1) => {
      if (isModalOpen()) return false
      const slide = current()
      if (slide && canScrollWithin(slide, direction)) return false
      goTo(activeRef.current + direction)
      return true
    }

    let wheelTotal = 0
    let quietUntil = 0
    const onWheel = (event: WheelEvent) => {
      if (isModalOpen()) return
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return // horizontal carousels
      const slide = current()
      const direction = event.deltaY > 0 ? 1 : -1
      if (slide && canScrollWithin(slide, direction)) {
        wheelTotal = 0
        return
      }
      const now = performance.now()
      if (isMotionBusy() || now < quietUntil) {
        quietUntil = now + WHEEL_COOLDOWN_MS
        return
      }
      const { flip, total } = wheelIntent(wheelTotal, event.deltaY)
      wheelTotal = total
      if (flip) {
        quietUntil = now + WHEEL_COOLDOWN_MS
        goTo(activeRef.current + flip)
      }
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (isTypingTarget(event.target) || isModalOpen()) return
      const intent = keyIntent(event)
      if (!intent) return
      if (intent === 'first' || intent === 'last') {
        event.preventDefault()
        goTo(intent === 'first' ? 0 : slidesOf(deck).length - 1)
        return
      }
      if (step(intent === 'next' ? 1 : -1)) event.preventDefault()
    }

    let touchY: number | null = null
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? null
    }
    const onTouchEnd = (event: TouchEvent) => {
      const endY = event.changedTouches[0]?.clientY
      if (touchY === null || endY === undefined) return
      const distance = touchY - endY
      touchY = null
      if (Math.abs(distance) >= SWIPE_DISTANCE) step(distance > 0 ? 1 : -1)
    }

    // Links to a section on this page flip to its slide instead of scrolling.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return
      const link = (event.target as Element | null)?.closest('a')
      if (!link?.hash) return
      const url = new URL(link.href)
      if (url.pathname !== window.location.pathname) return
      const index = slideIndexForHash(slidesOf(deck), url.hash)
      if (index < 0) return
      // Not stopped: the link's own handlers still run (e.g. a menu closing itself), and
      // router links skip navigation because the default is prevented.
      event.preventDefault()
      goTo(index)
    }

    const onHashChange = () => {
      const index = slideIndexForHash(slidesOf(deck), window.location.hash)
      if (index >= 0) goTo(index)
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('click', onClick, true)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [deckRef, goTo])

  return { active, goTo }
}
