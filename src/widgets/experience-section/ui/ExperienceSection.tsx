import { useId, useState } from 'react'
import { Link } from 'react-router'

import { JOBS } from '@/entities/job'
import { findProject } from '@/entities/project'
import { ANCHORS, PROFILE, ROUTES } from '@/shared/config'
import { toBinaryIndex } from '@/shared/lib/binary'
import { cx } from '@/shared/lib/classnames'
import { SOLID_ATTR } from '@/shared/lib/motion'
import type { SectionPosition } from '@/shared/ui'
import { Hairline, Label, Section, Tags } from '@/shared/ui'

import styles from './ExperienceSection.module.css'

/**
 * Points a phone shows before "+ N more" (the stack is folded away too); keep in sync with
 * the CSS below 600 px.
 */
const PHONE_POINTS = 2

/**
 * Design: frame L5 · Experience. A timeline of jobs on the left; hover, focus or click one
 * to read what I did there on the right. Jobs come from content/experience.yaml.
 */
export function ExperienceSection(position: SectionPosition) {
  const [active, setActive] = useState(0)
  // Phones show the first few points of a job; this opens the rest of the active one.
  const [expanded, setExpanded] = useState(false)
  const baseId = useId()
  const panelId = (i: number) => `${baseId}-${String(i)}`

  return (
    <Section
      id={ANCHORS.experience}
      {...position}
      label="Experience"
      title="Experience."
      aside={
        <Link to={ROUTES.cv} className={styles.cvLink}>
          full CV → /cv · pdf
        </Link>
      }
      footer={
        <div className={styles.footnote}>
          <Label>Education · {PROFILE.education}</Label>
          <Label>{PROFILE.selfTaught}</Label>
        </div>
      }
    >
      <div className={styles.layout}>
        <ol className={styles.list} aria-label="Jobs">
          <Hairline />
          {JOBS.map((job, i) => {
            const select = () => {
              if (i === active) return
              setActive(i)
              setExpanded(false)
            }
            return (
              <li key={job.period}>
                <button
                  type="button"
                  className={styles.row}
                  aria-pressed={i === active}
                  aria-controls={panelId(i)}
                  data-current={job.current ? '' : undefined}
                  onClick={select}
                  onMouseEnter={select}
                  onFocus={select}
                >
                  <span className={styles.years}>{job.years}</span>
                  <span className={styles.dot} aria-hidden="true" {...{ [SOLID_ATTR]: '' }} />
                  <span className={styles.rowText}>
                    <span className={styles.rowCompany}>{job.company}</span>
                    <span className={styles.rowRole}>{job.role}</span>
                  </span>
                  <Hairline edge="bottom" />
                </button>
              </li>
            )
          })}
        </ol>

        {/* Every job sits in the same cell; the panel keeps the height of the fullest one. */}
        <div className={styles.stage} aria-live="polite">
          {JOBS.map((job, i) => {
            const isActive = i === active
            const projects = job.projects.map((slug) => findProject(slug)?.name ?? slug)
            const hiddenOnPhones = job.points.length - PHONE_POINTS
            return (
              <article
                key={job.period}
                id={panelId(i)}
                className={styles.panel}
                data-active={isActive ? '' : undefined}
                data-expanded={isActive && expanded ? '' : undefined}
                aria-hidden={isActive ? undefined : true}
                {...(isActive ? {} : { inert: true })}
              >
                <div className={styles.panelMeta}>
                  <Label>{job.period}</Label>
                  <Label>{toBinaryIndex(i + 1)}</Label>
                </div>
                <h3 className={styles.role}>{job.role}</h3>
                <p className={styles.company}>
                  <span className={styles.companyName}>{job.company}</span> · {job.about}
                </p>
                <ul className={styles.points}>
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {hiddenOnPhones > 0 ? (
                  <button
                    type="button"
                    className={styles.more}
                    aria-expanded={isActive && expanded}
                    onClick={() => {
                      setExpanded((open) => !open)
                    }}
                  >
                    {isActive && expanded ? '− less' : `+ ${String(hiddenOnPhones)} more`}
                  </button>
                ) : null}
                {projects.length > 0 || job.stack.length > 0 ? (
                  <div className={styles.tags}>
                    {projects.length > 0 ? (
                      <div className={styles.tagGroup}>
                        <Label>Projects</Label>
                        <Tags items={projects} label="Projects" />
                      </div>
                    ) : null}
                    {job.stack.length > 0 ? (
                      <div className={cx(styles.tagGroup, styles.stackGroup)}>
                        <Label>Stack</Label>
                        <Tags items={job.stack} label="Stack" />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>
      </div>
    </Section>
  )
}
