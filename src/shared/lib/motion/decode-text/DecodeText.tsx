import { useEffect, useRef, useState } from 'react'

import { prefersReducedMotion } from '@/shared/lib/media'

import { useInView } from '../in-view/use-in-view'
import { scramble } from './scramble'

const MS_PER_CHAR = 20
const SCRAMBLE_FRAMES_MS = 45

interface DecodeTextProps {
  text: string
  /** Also replay when hovered (nav items). */
  replayOnHover?: boolean
  className?: string | undefined
}

/**
 * Text that scrambles through 0/1 and resolves left to right when it enters the viewport.
 * Screen readers and the pre-rendered HTML always get the real text.
 */
export function DecodeText({ text, replayOnHover = false, className }: DecodeTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { threshold: 0.5 })
  const [display, setDisplay] = useState(text)
  const [run, setRun] = useState(0)

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return
    const start = performance.now()
    const timer = setInterval(() => {
      const revealed = Math.floor((performance.now() - start) / MS_PER_CHAR)
      setDisplay(scramble(text, revealed))
      if (revealed >= text.length) clearInterval(timer)
    }, SCRAMBLE_FRAMES_MS)
    return () => {
      clearInterval(timer)
      setDisplay(text)
    }
  }, [inView, text, run])

  return (
    <span
      ref={ref}
      className={className}
      onMouseEnter={
        replayOnHover
          ? () => {
              setRun((n) => n + 1)
            }
          : undefined
      }
    >
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  )
}
