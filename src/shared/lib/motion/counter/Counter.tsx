import { useEffect, useRef, useState } from 'react'

import { prefersReducedMotion } from '@/shared/lib/media'

import { useInView } from '../in-view/use-in-view'
import { countAt, splitNumber } from './count-up'

const DURATION_MS = 900

/** A fact like "7 years" whose number counts up from zero when it enters the viewport. */
export function Counter({ text, className }: { text: string; className?: string | undefined }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref)
  const parts = splitNumber(text)
  const [value, setValue] = useState(parts?.value ?? 0)

  useEffect(() => {
    if (!inView || !parts || prefersReducedMotion()) return
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const elapsed = now - start
      setValue(countAt(parts.value, elapsed, DURATION_MS))
      if (elapsed < DURATION_MS) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      setValue(parts.value)
    }
    // parts is derived from text
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, text])

  if (!parts) return <span className={className}>{text}</span>
  return (
    <span ref={ref} className={className}>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {parts.before}
        {value}
        {parts.after}
      </span>
    </span>
  )
}
