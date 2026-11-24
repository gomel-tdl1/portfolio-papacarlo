import { PRINCIPLES } from '@/entities/principle'
import { ANCHORS } from '@/shared/config'
import { toCounter } from '@/shared/lib/binary'
import type { SectionPosition } from '@/shared/ui'
import { Label, Section } from '@/shared/ui'

import styles from './PrinciplesSection.module.css'

/** Design: frame L4 · How I make decisions. Each principle hides a real example. */
export function PrinciplesSection(position: SectionPosition) {
  return (
    <Section
      id={ANCHORS.principles}
      {...position}
      label="How I work"
      title="How I make decisions."
      aside={<Label className={styles.hint}>Hover for the real story</Label>}
    >
      <ul className={styles.grid}>
        {PRINCIPLES.map((principle, i) => (
          // Focusable so keyboard users can reveal the example like mouse users do.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          <li key={principle.title} className={styles.card} tabIndex={0}>
            <Label as="p">{toCounter(i + 1)}</Label>
            <h3 className={styles.title}>{principle.title}</h3>
            <p className={styles.text}>{principle.text}</p>
            <p className={styles.example}>
              <Label className={styles.exampleLabel}>For example</Label>
              {principle.example}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
