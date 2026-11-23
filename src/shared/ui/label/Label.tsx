import type { ReactNode } from 'react'

import { cx } from '@/shared/lib/classnames'

import styles from './Label.module.css'

type LabelTag = 'span' | 'p' | 'div' | 'dt'

/** Small mono uppercase label: section indexes, captions, "what you get". */
export function Label({
  as: Tag = 'span',
  className,
  children,
}: {
  as?: LabelTag
  className?: string | undefined
  children: ReactNode
}) {
  return <Tag className={cx(styles.label, className)}>{children}</Tag>
}
