import type { ReactNode } from 'react'
import { useId } from 'react'

import { toBinaryIndex, toCounter } from '@/shared/lib/binary'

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
  title: ReactNode
  aside?: ReactNode
  children?: ReactNode
}

/**
 * Shared frame for every numbered section: hairline, binary index, "02 / 07" counter
 * and the display title. Keeps all sections visually consistent and DRY.
 */
export function Section({ id, index, total, label, title, aside, children }: SectionProps) {
  const titleId = useId()

  return (
    <section id={id} className={styles.section} aria-labelledby={titleId}>
      <Container>
        <div className={styles.meta}>
          <Hairline />
          <span className={styles.label}>
            {toBinaryIndex(index)} — {label}
          </span>
          <span className={styles.label} aria-label={`Section ${index} of ${total}`}>
            {toCounter(index)} / {toCounter(total)}
          </span>
        </div>
        <div className={styles.heading}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {aside ? <div className={styles.aside}>{aside}</div> : null}
        </div>
        {children ? <div className={styles.body}>{children}</div> : null}
      </Container>
    </section>
  )
}
