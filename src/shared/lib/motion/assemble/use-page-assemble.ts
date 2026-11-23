import type { RefObject } from 'react'
import { useLayoutEffect } from 'react'

import { prefersReducedMotion } from '@/shared/lib/media'

import type { AssembleConfig } from './config'
import { ASSEMBLE_CONFIG } from './config'
import { runAssemble } from './run-assemble'
import { cancelBootFailsafe, isAssembled, markAssembled } from './session'

const fontsReady = (): Promise<unknown> =>
  'fonts' in document ? document.fonts.ready : Promise.resolve()

/**
 * Assembles the page inside `rootRef` from falling 0/1, revealing it with a scan line as the
 * visitor scrolls. Plays once per page per session and never with reduced motion.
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

    const reveal = () => {
      root.style.clipPath = ''
    }

    if (prefersReducedMotion() || isAssembled(pathname)) {
      cancelBootFailsafe()
      reveal()
      return
    }

    root.style.clipPath = 'inset(0 0 100% 0)'
    cancelBootFailsafe()

    let cancelled = false
    let stop: () => void = () => undefined
    // Measure only once web fonts are in, or every text position would be off.
    void fontsReady().then(() => {
      if (cancelled) return
      stop = runAssemble(root, config, () => {
        reveal()
        markAssembled(pathname)
      })
    })

    return () => {
      cancelled = true
      stop()
      reveal()
    }
  }, [rootRef, pathname, config])
}
