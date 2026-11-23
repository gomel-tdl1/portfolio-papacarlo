import type { CSSProperties, ReactNode } from 'react'

import { cx } from '@/shared/lib/classnames'

import styles from './Marquee.module.css'

interface MarqueeProps {
  items: readonly string[]
  /** One full loop, seconds. */
  durationS: number
  gapPx?: number
  renderItem?: (item: string) => ReactNode
  separator?: ReactNode
  className?: string | undefined
  ariaLabel: string
}

/**
 * Endless horizontal ticker. The list is rendered twice for a seamless loop; the copy is
 * hidden from assistive tech, which reads the items once as a normal list.
 */
export function Marquee({
  items,
  durationS,
  gapPx = 24,
  renderItem = (item) => item,
  separator = '·',
  className,
  ariaLabel,
}: MarqueeProps) {
  const list = (hidden: boolean) => (
    <ul
      className={styles.list}
      aria-hidden={hidden || undefined}
      aria-label={hidden ? undefined : ariaLabel}
    >
      {items.map((item) => (
        <li key={item}>
          {renderItem(item)} <span aria-hidden="true">{separator}</span>
        </li>
      ))}
    </ul>
  )

  return (
    <div
      className={cx(styles.marquee, className)}
      style={
        { '--marquee-duration': `${durationS}s`, '--marquee-gap': `${gapPx}px` } as CSSProperties
      }
    >
      <div className={styles.track}>
        {list(false)}
        {list(true)}
      </div>
    </div>
  )
}
