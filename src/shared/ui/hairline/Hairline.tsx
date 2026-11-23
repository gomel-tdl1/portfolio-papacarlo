import { SOLID_ATTR } from '@/shared/lib/motion'

import styles from './Hairline.module.css'

/**
 * 1px rule along the top edge of its (positioned) parent. A real element rather than a
 * border, so the assemble effect can see it and build it out of glyphs.
 */
export function Hairline() {
  return <span className={styles.hairline} aria-hidden="true" {...{ [SOLID_ATTR]: '' }} />
}
