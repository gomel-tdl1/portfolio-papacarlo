import type { HTMLAttributes } from 'react'

import { cx } from '@/shared/lib/classnames'

import styles from './Container.module.css'

/** Page-width wrapper with the site gutters. One place defines horizontal rhythm. */
export function Container({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx(styles.container, className)} {...rest} />
}
