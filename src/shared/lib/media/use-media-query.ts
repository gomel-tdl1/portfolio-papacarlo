import { useCallback, useSyncExternalStore } from 'react'

/** Subscribes to a CSS media query. Returns `false` where `matchMedia` is unavailable. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window.matchMedia !== 'function') return () => undefined
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => {
        list.removeEventListener('change', onChange)
      }
    },
    [query],
  )

  const getSnapshot = () =>
    typeof window.matchMedia === 'function' && window.matchMedia(query).matches

  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

export const MEDIA = {
  /** A real mouse or trackpad: hover-driven effects only make sense here. */
  finePointer: '(hover: hover) and (pointer: fine)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
} as const

export const useFinePointer = () => useMediaQuery(MEDIA.finePointer)
export const usePrefersReducedMotion = () => useMediaQuery(MEDIA.reducedMotion)

/** Non-reactive check, for code that runs once (effects, boot scripts). */
export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(MEDIA.reducedMotion).matches
}
