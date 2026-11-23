import { useCallback, useState } from 'react'

/**
 * Which highlight is on stage. The progress bar's CSS animation drives auto-advance:
 * when it ends, `onCycleEnd` moves on, so the bar and the switch can never drift apart,
 * and pausing is just pausing the animation.
 */
export function useHighlightCycle(count: number) {
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)

  const show = useCallback(
    (index: number) => {
      setActive(((index % count) + count) % count)
    },
    [count],
  )

  return {
    active,
    show,
    paused: hovered,
    onCycleEnd: useCallback(() => {
      setActive((current) => (current + 1) % count)
    }, [count]),
    pauseHandlers: {
      onMouseEnter: () => {
        setHovered(true)
      },
      onMouseLeave: () => {
        setHovered(false)
      },
    },
  }
}
