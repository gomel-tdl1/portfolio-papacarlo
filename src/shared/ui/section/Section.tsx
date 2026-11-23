import type { ReactNode } from 'react'
import { useId } from 'react'

import { toBinaryIndex, toCounter } from '@/shared/lib/binary'
import { cx } from '@/shared/lib/classnames'
import { ASSEMBLE_PROPS, DecodeText } from '@/shared/lib/motion'

import { Container } from '../container'
import { Hairline } from '../hairline'
import styles from './Section.module.css'

/** Where a section sits on its page. The page owns the order; sections only render it. */
export interface SectionPosition {
  index: number
  total: number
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
  className?: string | undefined
  children?: ReactNode
}

/**
 * Shared frame for every numbered section: hairline, binary index, "02 / 07" counter
 * and the display title. Keeps all sections visually consistent and DRY.
 */
export function Section({
  id,
  index,
  total,
  label,
  title,
  intro,
  aside,
  className,
  children,
}: SectionProps) {
  const titleId = useId()
  const indexLabel = `${toBinaryIndex(index)} — ${label}`

  return (
    <section
      id={id}
      className={cx(styles.section, className)}
      {...ASSEMBLE_PROPS}
      {...(title ? { 'aria-labelledby': titleId } : { 'aria-label': label })}
    >
      <Container>
        <div className={styles.meta}>
          <Hairline />
          <DecodeText text={indexLabel} className={styles.label} />
          <span className={styles.label} aria-label={`Section ${index} of ${total}`}>
            {toCounter(index)} / {toCounter(total)}
          </span>
        </div>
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
    </section>
  )
}
