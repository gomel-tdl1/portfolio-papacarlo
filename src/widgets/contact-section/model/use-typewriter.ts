import { useEffect, useState } from 'react'

import { prefersReducedMotion } from '@/shared/lib/media'

const CHARS_PER_TICK = 2
const TICK_MS = 18

/**
 * Types `length` characters out, 2 every 18 ms, each time `runKey` changes while `active`.
 * Until then (and in pre-rendered HTML) the full text is shown.
 */
export function useTypewriter(length: number, runKey: unknown, active: boolean): number {
  const [progress, setProgress] = useState<{ run: unknown; typed: number } | null>(null)
  const animate = active && !prefersReducedMotion()

  useEffect(() => {
    if (!animate) return
    let typed = 0
    const timer = setInterval(() => {
      typed = Math.min(typed + CHARS_PER_TICK, length)
      setProgress({ run: runKey, typed })
      if (typed >= length) clearInterval(timer)
    }, TICK_MS)
    return () => {
      clearInterval(timer)
    }
  }, [animate, length, runKey])

  if (!animate) return length
  return progress && progress.run === runKey ? progress.typed : 0
}
