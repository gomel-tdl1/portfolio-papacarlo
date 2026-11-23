import type { RefObject } from 'react'
import { useLayoutEffect } from 'react'

import { prefersReducedMotion } from '@/shared/lib/media'

import type { AssembleConfig } from './config'
import { ASSEMBLE_CONFIG } from './config'
import { HIDDEN_CLIP, runAssemble } from './run-assemble'
import { ASSEMBLE_ATTR, cancelBootFailsafe, isAssembled, markAssembled } from './session'

/**
 * Whether an element should start assembling: enough of it is on screen, or, for elements
 * taller than the screen (which can never be 30 % visible), it fills half of the viewport.
 *
 * Measured by hand rather than with IntersectionObserver: browsers apply the element's own
 * clip-path to observer entries, so a fully clipped (hidden) section never "intersects".
 */
export function shouldTrigger(
  box: Pick<DOMRect, 'top' | 'bottom' | 'height'>,
  viewportHeight: number,
  threshold: number,
): boolean {
  const visible = Math.min(box.bottom, viewportHeight) - Math.max(box.top, 0)
  if (visible <= 0 || box.height <= 0) return false
  return visible / box.height >= threshold || visible >= viewportHeight / 2
}

const fontsReady = (): Promise<unknown> =>
  'fonts' in document ? document.fonts.ready : Promise.resolve()

/**
 * Every `[data-assemble]` element inside `rootRef` builds itself out of falling 0/1 the first
 * time it scrolls into view. Once all of them have, the page is remembered for the session
 * and shown straight away next time. Never runs with reduced motion.
 */
export function usePageAssemble(
  rootRef: RefObject<HTMLElement | null>,
  pathname: string,
  config: AssembleConfig = ASSEMBLE_CONFIG,
): void {
  // Layout effect: hide the new page before the browser paints it.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const units = Array.from(root.querySelectorAll<HTMLElement>(`[${ASSEMBLE_ATTR}]`))
    const revealAll = () => {
      for (const unit of units) unit.style.clipPath = ''
    }

    cancelBootFailsafe()
    if (prefersReducedMotion() || isAssembled(pathname) || units.length === 0) {
      revealAll()
      return
    }

    for (const unit of units) unit.style.clipPath = HIDDEN_CLIP
    const stops: (() => void)[] = []
    let remaining = units.length
    let pending = units
    let cancelled = false
    let frame = 0

    const play = (unit: HTMLElement) => {
      stops.push(
        runAssemble(unit, config, () => {
          remaining -= 1
          if (remaining === 0) markAssembled(pathname)
        }),
      )
    }

    const check = () => {
      frame = 0
      const viewport = window.innerHeight
      pending = pending.filter((unit) => {
        if (!shouldTrigger(unit.getBoundingClientRect(), viewport, config.triggerThreshold))
          return true
        play(unit)
        return false
      })
      if (pending.length === 0) stopWatching()
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    const stopWatching = () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }

    // Measure only once web fonts are in, or every text position would be off.
    void fontsReady().then(() => {
      if (cancelled) return
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
      check()
    })

    return () => {
      cancelled = true
      stopWatching()
      for (const stop of stops) stop()
      revealAll()
    }
  }, [rootRef, pathname, config])
}
