import { cx } from '@/shared/lib/classnames'
import { SOLID_ATTR } from '@/shared/lib/motion'

import styles from './Hairline.module.css'

/**
 * 1px rule along the top (or bottom) edge of its positioned parent. A real element rather
 * than a border, so the assemble effect can see it and build it out of glyphs.
 */
export function Hairline({ edge = 'top' }: { edge?: 'top' | 'bottom' }) {
  return (
    <span
      className={cx(styles.hairline, edge === 'bottom' && styles.bottom)}
      aria-hidden="true"
      {...{ [SOLID_ATTR]: '' }}
    />
  )
}
