import type { RefObject } from 'react'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useBlocker, useLocation } from 'react-router'

import { prefersReducedMotion } from '@/shared/lib/media'
import {
  ASSEMBLE_CONFIG,
  ASSEMBLE_TRANSITION_CONFIG,
  assembleElement,
  assembleUnits,
  cancelBootFailsafe,
  dissolveElement,
  hideUnits,
  queueMotion,
  revealUnits,
  visibleUnits,
  withMotion,
} from '@/shared/lib/motion'

const fontsReady = (): Promise<unknown> =>
  'fonts' in document ? document.fonts.ready : Promise.resolve()

/**
 * Route changes as screen transitions: the current screen dissolves into falling 0/1,
 * then the new one assembles out of them. The very first load assembles with the full
 * design timing; later transitions use the faster profile.
 */
export function usePageTransitions(rootRef: RefObject<HTMLElement | null>): void {
  const { pathname } = useLocation()
  const firstLoad = useRef(true)

  // Leaving: hold the navigation until the visible screen has dissolved.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      currentLocation.pathname !== nextLocation.pathname && !prefersReducedMotion(),
  )
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    const root = rootRef.current
    const units = root ? visibleUnits(root) : []
    void withMotion(async () => {
      await Promise.all(
        units.map((unit) => dissolveElement(unit, ASSEMBLE_TRANSITION_CONFIG).finished),
      )
    }).finally(() => {
      blocker.proceed()
    })
  }, [blocker, rootRef])

  // Arriving: hide the new screen before it paints, then assemble what is on screen.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const all = assembleUnits(root)
    cancelBootFailsafe()
    if (prefersReducedMotion()) {
      revealUnits(all)
      return
    }

    hideUnits(all)

    let cancelled = false
    const stops: (() => void)[] = []
    // Queued, not dropped: if this effect re-runs while the previous run is still winding
    // down, the new screen must still assemble, or it would stay hidden.
    void queueMotion(async () => {
      // Measure only once web fonts are in, or every text position would be off.
      await fontsReady()
      if (cancelled) return
      const config = firstLoad.current ? ASSEMBLE_CONFIG : ASSEMBLE_TRANSITION_CONFIG
      firstLoad.current = false
      const visible = visibleUnits(root)
      // Units that are not on screen (other slides) are shown as is.
      revealUnits(all.filter((unit) => !visible.includes(unit)))
      const playbacks = visible.map((unit) => assembleElement(unit, config))
      stops.push(...playbacks.map((p) => p.stop))
      await Promise.all(playbacks.map((p) => p.finished))
    })

    return () => {
      cancelled = true
      for (const stop of stops) stop()
      revealUnits(all)
    }
  }, [rootRef, pathname])
}
