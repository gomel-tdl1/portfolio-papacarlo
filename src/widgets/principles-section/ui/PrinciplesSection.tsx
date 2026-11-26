import { useId, useState } from 'react'

import { PRINCIPLES } from '@/entities/principle'
import { ANCHORS } from '@/shared/config'
import { toCounter } from '@/shared/lib/binary'
import type { SectionPosition } from '@/shared/ui'
import { Label, Section } from '@/shared/ui'

import styles from './PrinciplesSection.module.css'

/**
 * Design: frames L4 / T4 / M4 · How I make decisions. Each principle hides a real example.
 * Desktops show every example and light up the one you point at. Tablets hide the
 * examples until a principle is tapped; phones fold the whole principle into an accordion.
 */
export function PrinciplesSection(position: SectionPosition) {
  const [open, setOpen] = useState<number | null>(0)
  const baseId = useId()

  return (
    <Section
      id={ANCHORS.principles}
      {...position}
      label="How I work"
      title="How I make decisions."
      aside={
        <Label className={styles.hint}>
          <span className={styles.hintHover}>Hover for the real story</span>
          <span className={styles.hintTap}>Tap for the real story</span>
        </Label>
      }
    >
      <ul className={styles.grid}>
        {PRINCIPLES.map((principle, i) => {
          const isOpen = i === open
          const detailsId = `${baseId}-${String(i)}`
          return (
            <li key={principle.title} className={styles.card} data-open={isOpen ? '' : undefined}>
              <h3>
                <button
                  type="button"
                  className={styles.toggle}
                  aria-expanded={isOpen}
                  aria-controls={detailsId}
                  onClick={() => {
                    setOpen(isOpen ? null : i)
                  }}
                >
                  <Label className={styles.number}>{toCounter(i + 1)}</Label>
                  <span className={styles.title}>{principle.title}</span>
                  <span className={styles.sign} aria-hidden="true" />
                </button>
              </h3>
              <div id={detailsId} className={styles.details}>
                <p className={styles.text}>{principle.text}</p>
                <p className={styles.example}>
                  <Label className={styles.exampleLabel}>For example</Label>
                  {principle.example}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
