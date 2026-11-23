import { useMemo } from 'react'

import { toBinaryIndex } from '@/shared/lib/binary'

import { useActiveSection } from '../model/use-active-section'
import styles from './SectionRail.module.css'

export interface RailSection {
  id: string
  label: string
}

/**
 * Fixed rail on the right: one binary index per full-screen section, the current one lit
 * green. Works as a custom scrollbar for the landing; hovering reveals section names.
 */
export function SectionRail({ sections }: { sections: readonly RailSection[] }) {
  const ids = useMemo(() => sections.map((section) => section.id), [sections])
  const active = useActiveSection(ids)

  return (
    <nav className={styles.rail} aria-label="Sections">
      <ol className={styles.list}>
        {sections.map((section, i) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className={styles.link}
              aria-current={section.id === active ? 'true' : undefined}
            >
              <span className={styles.text}>
                <span className={styles.name}>{section.label}</span>
                {toBinaryIndex(i + 1)}
              </span>
              <span className={styles.tick} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
