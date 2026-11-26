import type { CSSProperties } from 'react'
import { useId, useRef } from 'react'

import { toBinaryIndex } from '@/shared/lib/binary'
import { Container } from '@/shared/ui'

import styles from './SectionNav.module.css'

export interface NavSection {
  id: string
  label: string
}

/**
 * Where you are on the landing, in the middle of a section's index row: one tick per
 * section, the current one lit. Clicking it drops a panel from the top of the screen, a
 * progress track with every section on it; choosing one flips there. On phones the panel
 * is a full-screen menu with one big row per section (Doop frame M0).
 *
 * Built on the native popover, so it opens, closes on Esc or an outside click, and works
 * without JS. The links are plain anchors; the page-slides feature turns them into flips.
 */
export function SectionNav({
  sections,
  current,
}: {
  sections: readonly NavSection[]
  /** Index of the section this nav sits in. */
  current: number
}) {
  const panelId = useId()
  const panelRef = useRef<HTMLElement>(null)
  const here = sections[current]
  // The track fills up to the current stop; each stop starts its own column.
  const progress = sections.length > 0 ? current / sections.length : 0

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        popoverTarget={panelId}
        aria-label={`Sections: ${here?.label ?? ''}, ${String(current + 1)} of ${String(sections.length)}`}
      >
        <span className={styles.ticks} aria-hidden="true">
          {sections.map((section, i) => (
            <i
              key={section.id}
              className={styles.tick}
              data-state={i === current ? 'current' : i < current ? 'past' : undefined}
            />
          ))}
        </span>
      </button>

      <nav
        ref={panelRef}
        id={panelId}
        popover="auto"
        className={styles.panel}
        aria-label="Sections"
      >
        <Container>
          {/* Phones open the panel full screen, where there is no backdrop to tap away. */}
          <button
            type="button"
            className={styles.close}
            popoverTarget={panelId}
            popoverTargetAction="hide"
            aria-label="Close sections"
          />
          <ol className={styles.track} style={{ '--progress': progress } as CSSProperties}>
            {sections.map((section, i) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className={styles.stop}
                  aria-current={i === current ? 'true' : undefined}
                  data-past={i < current ? '' : undefined}
                  onClick={() => {
                    panelRef.current?.hidePopover()
                  }}
                >
                  <span className={styles.index}>{toBinaryIndex(i + 1)}</span>
                  <span className={styles.name}>{section.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </Container>
      </nav>
    </>
  )
}
