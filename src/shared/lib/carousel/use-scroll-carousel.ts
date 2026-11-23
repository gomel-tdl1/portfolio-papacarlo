import type { RefObject } from 'react'
import { useCallback, useEffect, useState } from 'react'

import { prefersReducedMotion } from '@/shared/lib/media'

import type { CarouselState } from './carousel-state'
import { carouselState } from './carousel-state'

const INITIAL: CarouselState = { first: 0, visible: 1, atStart: true, atEnd: false }

function measure(track: HTMLElement): CarouselState {
  const [a, b] = Array.from(track.children) as HTMLElement[]
  const step = a && b ? b.offsetLeft - a.offsetLeft : (a?.offsetWidth ?? 0)
  return carouselState({
    scrollLeft: track.scrollLeft,
    clientWidth: track.clientWidth,
    scrollWidth: track.scrollWidth,
    step,
    count: track.children.length,
  })
}

/**
 * A horizontal carousel on top of native scrolling (scroll-snap), so it works without JS,
 * with touch, trackpads and the keyboard. Adds arrow buttons, mouse drag and position.
 */
export function useScrollCarousel(trackRef: RefObject<HTMLElement | null>) {
  const [state, setState] = useState(INITIAL)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const update = () => {
      setState(measure(track))
    }
    update()
    track.addEventListener('scroll', update, { passive: true })
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null
    resize?.observe(track)

    // Mouse drag; touch and trackpads already scroll natively.
    let drag: { x: number; left: number } | null = null
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      drag = { x: event.clientX, left: track.scrollLeft }
      track.dataset.dragging = ''
    }
    const onMove = (event: PointerEvent) => {
      if (!drag) return
      track.scrollLeft = drag.left - (event.clientX - drag.x)
    }
    const onUp = () => {
      if (!drag) return
      drag = null
      delete track.dataset.dragging
    }
    track.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    return () => {
      track.removeEventListener('scroll', update)
      resize?.disconnect()
      track.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [trackRef])

  const go = useCallback(
    (direction: -1 | 1) => {
      const track = trackRef.current
      const [a, b] = Array.from(track?.children ?? []) as HTMLElement[]
      if (!track || !a) return
      const step = b ? b.offsetLeft - a.offsetLeft : a.offsetWidth
      track.scrollBy({
        left: direction * step,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      })
    },
    [trackRef],
  )

  return {
    ...state,
    prev: useCallback(() => {
      go(-1)
    }, [go]),
    next: useCallback(() => {
      go(1)
    }, [go]),
  }
}
