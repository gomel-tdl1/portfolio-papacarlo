import { toBinaryIndex } from '@/shared/lib/binary'

import styles from './SectionRail.module.css'

export interface RailSection {
  id: string
  label: string
}

/**
 * Fixed rail on the right: one binary index per full-screen section, the current one lit
 * green. Works as the landing's scrollbar; hovering reveals section names. The links are
 * plain anchors, so the page-slides feature turns a click into a flip.
 */
export function SectionRail({
  sections,
  activeId,
}: {
  sections: readonly RailSection[]
  /** The section on screen now. */
  activeId: string | undefined
}) {
  return (
    <nav className={styles.rail} aria-label="Sections">
      <ol className={styles.list}>
        {sections.map((section, i) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className={styles.link}
              aria-current={section.id === activeId ? 'true' : undefined}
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
