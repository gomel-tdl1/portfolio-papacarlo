import { cx } from '@/shared/lib/classnames'

import styles from './Tags.module.css'

/** A row of small mono chips: a stack, related projects. Renders nothing when empty. */
export function Tags({
  items,
  label,
  className,
}: {
  items: readonly string[]
  /** Names the list for assistive tech, e.g. "Built with". */
  label: string
  className?: string | undefined
}) {
  if (items.length === 0) return null
  return (
    <ul className={cx(styles.tags, className)} aria-label={label}>
      {items.map((item) => (
        <li key={item} className={styles.tag}>
          {item}
        </li>
      ))}
    </ul>
  )
}
