import type { CSSProperties, ReactNode } from 'react'
import { useRef } from 'react'

import { useHydrated } from '@/shared/lib/hydration'

import { useInView } from '../in-view/use-in-view'
import styles from './HairlineDraw.module.css'

type DrawState = 'armed' | 'drawn'

/** Wraps line art (inline SVG) so its strokes draw in when it enters the viewport. */
export function HairlineDraw({
  children,
  durationMs = 1600,
  className,
}: {
  children: ReactNode
  durationMs?: number
  className?: string | undefined
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref)
  // Arm only after hydration, so pre-rendered HTML shows the finished drawing.
  const hydrated = useHydrated()
  const state: DrawState | undefined = hydrated ? (inView ? 'drawn' : 'armed') : undefined

  return (
    <span
      ref={ref}
      className={className ? `${styles.draw} ${className}` : styles.draw}
      data-state={state}
      style={{ '--draw-duration': `${durationMs}ms` } as CSSProperties}
    >
      {children}
    </span>
  )
}
