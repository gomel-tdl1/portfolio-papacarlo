import type { RefObject } from 'react'
import { useEffect, useState } from 'react'

interface Options {
  /** Share of the element that must be visible, 0..1. */
  threshold?: number
  /** Keep reporting `true` after the first time it is seen. */
  once?: boolean
}

/** Whether the element is (or, with `once`, has been) in the viewport. */
export function useInView(
  ref: RefObject<Element | null>,
  { threshold = 0.3, once = true }: Options = {},
): boolean {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (typeof IntersectionObserver !== 'function') {
      // No observer (very old browsers, tests): treat everything as visible.
      queueMicrotask(() => {
        setInView(true)
      })
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry?.isIntersecting ?? false
        setInView((previous) => (once ? previous || visible : visible))
        if (visible && once) observer.disconnect()
      },
      { threshold },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [ref, threshold, once])

  return inView
}
