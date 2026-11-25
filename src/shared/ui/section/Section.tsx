import type { ReactNode } from 'react'
import { useId } from 'react'

import { toBinaryIndex, toCounter } from '@/shared/lib/binary'
import { cx } from '@/shared/lib/classnames'
import { DecodeText } from '@/shared/lib/motion'

import { Container } from '../container'
import { Hairline } from '../hairline'
import styles from './Section.module.css'

/** Where a section sits on its page. The page owns the order; sections only render it. */
export interface SectionPosition {
  index: number
  total: number
  /** Page navigation for the middle of the index row (the landing's section nav). */
  nav?: ReactNode
}

interface SectionProps extends SectionPosition {
  id: string
  label: string
  /** Display title. Omit when the section lays out its own headings (then `label` names it). */
  title?: ReactNode
  /** Short line under the title. */
  intro?: ReactNode
  /** Right-hand side of the heading row: a note, a link or controls. */
  aside?: ReactNode
  /** Bottom row, pinned to the bottom of the screen (progress, tickers, footnotes). */
  footer?: ReactNode
  className?: string | undefined
  children?: ReactNode
}

/**
 * Shared frame for every numbered section, laid out as one screen: the index row pinned to
 * the top, the content centred, an optional footer row pinned to the bottom.
 */
export function Section({
  id,
  index,
  total,
  label,
  title,
  intro,
  aside,
  footer,
  nav,
  className,
  children,
}: SectionProps) {
  const titleId = useId()
  const indexLabel = `${toBinaryIndex(index)} — ${label}`

  return (
    <section
      id={id}
      className={cx(styles.section, className)}
      {...(title ? { 'aria-labelledby': titleId } : { 'aria-label': label })}
    >
      <Container className={styles.meta}>
        <Hairline />
        <DecodeText text={indexLabel} className={styles.label} />
        {nav ? <div className={styles.nav}>{nav}</div> : null}
        <span
          className={styles.counter}
          aria-label={`Section ${String(index)} of ${String(total)}`}
        >
          {toCounter(index)} / {toCounter(total)}
        </span>
      </Container>
      <Container className={styles.main}>
        {title ? (
          <div className={styles.heading}>
            <div>
              <h2 id={titleId} className={styles.title}>
                {title}
              </h2>
              {intro ? <p className={styles.intro}>{intro}</p> : null}
            </div>
            {aside ? <div className={styles.aside}>{aside}</div> : null}
          </div>
        ) : null}
        {children ? <div className={styles.body}>{children}</div> : null}
      </Container>
      {footer ? <Container className={styles.footer}>{footer}</Container> : null}
    </section>
  )
}
