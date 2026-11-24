import { Link } from 'react-router'

import { JOBS } from '@/entities/job'
import { findProject } from '@/entities/project'
import { ANCHORS, PROFILE, ROUTES } from '@/shared/config'
import { SOLID_ATTR } from '@/shared/lib/motion'
import type { SectionPosition } from '@/shared/ui'
import { Hairline, Label, Section } from '@/shared/ui'

import styles from './ExperienceSection.module.css'

/** Design: frame L5 · Experience. Jobs come from content/experience.yaml. */
export function ExperienceSection(position: SectionPosition) {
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
      <ol className={styles.list}>
        <Hairline edge="bottom" />
        {JOBS.map((job) => (
          <li key={job.period} className={styles.job} data-current={job.current ? '' : undefined}>
            <Hairline />
            <div className={styles.when}>
              <p className={styles.years}>{job.years}</p>
              <Label className={styles.period}>{job.period}</Label>
            </div>
            <span className={styles.dot} aria-hidden="true" {...{ [SOLID_ATTR]: '' }} />
            <div className={styles.what}>
              <h3 className={styles.role}>{job.role}</h3>
              <p className={styles.company}>
                {job.company} · {job.about}
              </p>
              {job.projects.length > 0 ? (
                <ul className={styles.links} aria-label="Case studies">
                  {job.projects.map((slug) => (
                    <li key={slug}>
                      <Link to={ROUTES.caseStudy(slug)} className={styles.link}>
                        → {findProject(slug)?.name ?? slug}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <ul className={styles.points}>
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  )
}
