import { useId, useState } from 'react'

import { SIDE_PROJECTS, TOOLS } from '@/entities/side-project'
import { ANCHORS, PROFILE } from '@/shared/config'
import { toCounter } from '@/shared/lib/binary'
import type { SectionPosition } from '@/shared/ui'
import { Hairline, Label, Marquee, Section } from '@/shared/ui'

import styles from './SideProjectsSection.module.css'

/** Design: frame L6 · Built for fun. Hover (or tap) a panel to open it. */
export function SideProjectsSection(position: SectionPosition) {
  const [active, setActive] = useState(0)
  const baseId = useId()

  return (
    <Section
      id={ANCHORS.sideProjects}
      {...position}
      label="Built for fun"
      title="What I build on weekends."
      aside={
        <p>
          Nobody asked me to build these. I use them every day — that’s usually how the best tools
          start.
        </p>
      }
      footer={
        <div className={styles.tools}>
          <Hairline />
          <Label className={styles.toolsLabel}>Tools I use</Label>
          <Marquee
            items={TOOLS}
            durationS={50}
            gapPx={36}
            className={styles.toolsMarquee}
            ariaLabel="Tools I use"
          />
        </div>
      }
    >
      <ul className={styles.accordion}>
        {SIDE_PROJECTS.map((project, i) => {
          const isActive = i === active
          const bodyId = `${baseId}-${String(i)}`
          return (
            <li
              key={project.title}
              className={styles.panel}
              data-active={isActive ? '' : undefined}
              onMouseEnter={() => {
                setActive(i)
              }}
            >
              <button
                type="button"
                className={styles.toggle}
                aria-expanded={isActive}
                aria-controls={bodyId}
                onClick={() => {
                  setActive(i)
                }}
                onFocus={() => {
                  setActive(i)
                }}
              >
                <span className={styles.short}>{project.short}</span>
              </button>
              <div id={bodyId} className={styles.body}>
                <Label as="p">
                  {toCounter(i + 1)} · {project.label}
                </Label>
                <h3 className={styles.title}>{project.title}</h3>
                <p className={styles.text}>{project.text}</p>
                {project.status.kind === 'live' ? (
                  <span className={styles.status}>
                    <i className={styles.live} aria-hidden="true" />
                    {project.status.text}
                  </span>
                ) : (
                  <a
                    className={styles.status}
                    href={PROFILE.contacts.github}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={isActive ? undefined : -1}
                  >
                    ↗ {project.status.text}
                  </a>
                )}
              </div>
              <div className={styles.terminal} aria-hidden="true">
                {project.terminal.map((line, n) => (
                  <div
                    key={line}
                    className={styles.line}
                    style={{ animationDelay: `${String(n * 0.4)}s` }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
