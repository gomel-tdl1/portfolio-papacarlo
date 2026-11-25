import { useState } from 'react'

import type { Project } from '@/entities/project'
import { Label, Tags } from '@/shared/ui'

import styles from './HighlightsSection.module.css'
import { ProjectShots } from './ProjectShots'

/** Points a phone shows before "+ N more"; keep in sync with the CSS below 600 px. */
const PHONE_POINTS = 2

interface ProjectStageProps {
  project: Project
  /** Binary index shown in the corner, e.g. 0011. */
  index: string
  active: boolean
  shotIndex: number
  onSelectShot: (index: number) => void
  onOpenShot: (index: number) => void
}

/**
 * One project on the highlights stage. All projects are rendered on top of each other and
 * only the active one is shown, so the stage keeps the height of the fullest project and
 * the page never jumps when autoplay switches projects.
 */
export function ProjectStage({
  project,
  index,
  active,
  shotIndex,
  onSelectShot,
  onOpenShot,
}: ProjectStageProps) {
  // Phones fold most of the story away; this opens it for the project on stage.
  const [expanded, setExpanded] = useState(false)
  if (!active && expanded) setExpanded(false)
  const hiddenOnPhones = project.did.length - PHONE_POINTS

  return (
    <div
      className={styles.slide}
      data-active={active ? '' : undefined}
      data-expanded={expanded ? '' : undefined}
      aria-hidden={active ? undefined : true}
      {...(active ? {} : { inert: true })}
    >
      <div className={styles.stageMeta}>
        <Label>{project.kind}</Label>
        <Label>
          {index} · {project.years}
        </Label>
      </div>
      <div className={styles.body}>
        <div className={styles.head}>
          <h3 className={styles.name}>{project.name}</h3>
          <p className={styles.what}>{project.what}</p>
        </div>

        <div className={styles.did}>
          <Label as="p">What I did</Label>
          <ul className={styles.didList}>
            {project.did.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <button
            type="button"
            className={styles.more}
            aria-expanded={expanded}
            onClick={() => {
              setExpanded((open) => !open)
            }}
          >
            {expanded
              ? '− less'
              : hiddenOnPhones > 0
                ? `+ ${String(hiddenOnPhones)} more`
                : '+ more'}
          </button>
        </div>

        {project.screenshots.length > 0 ? (
          <div className={styles.shots}>
            <ProjectShots
              name={project.name}
              url={project.url}
              shots={project.screenshots}
              current={shotIndex}
              active={active}
              onSelect={onSelectShot}
              onOpen={onOpenShot}
            />
          </div>
        ) : null}

        <div className={styles.foot}>
          <p className={styles.result}>
            <span className={styles.resultLabel}>Result · </span>
            {project.result}
          </p>
          <Tags items={project.stack} label="Built with" className={styles.stack} />
        </div>
      </div>
    </div>
  )
}
