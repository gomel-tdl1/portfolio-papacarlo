import type { ReactNode } from 'react'

import { toCounter } from '@/shared/lib/binary'
import { ASSEMBLE_PROPS } from '@/shared/lib/motion'
import { Hairline, Label } from '@/shared/ui'

import styles from './CaseStudyPage.module.css'

/** One numbered block of a case study: "01 — Numbers … production". */
export function CaseBlock({
  index,
  label,
  note,
  children,
}: {
  index: number
  label: string
  note?: string | undefined
  children: ReactNode
}) {
  return (
    <section className={styles.block} aria-label={label} {...ASSEMBLE_PROPS}>
      <div className={styles.blockHead}>
        <Hairline />
        <Label>
          {toCounter(index)} — {label}
        </Label>
        {note ? <Label>{note}</Label> : null}
      </div>
      <div className={styles.blockBody}>{children}</div>
    </section>
  )
}
