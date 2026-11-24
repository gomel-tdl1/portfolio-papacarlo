import type { Project } from '@/entities/project'
import { Label } from '@/shared/ui'

import styles from './HighlightsSection.module.css'
import { ProjectShots } from './ProjectShots'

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
  return (
    <div
      className={styles.slide}
      data-active={active ? '' : undefined}
      aria-hidden={active ? undefined : true}
      {...(active ? {} : { inert: true })}
    >
      <div className={styles.stageMeta}>
        <Label>{project.kind}</Label>
        <Label>
          {index} · {project.years}
        </Label>
      </div>
      <div className={styles.headline}>
        <div className={styles.headlineText}>
          <p className={styles.bigWord} aria-hidden="true">
            {project.bigWord}
          </p>
          <h3 className={styles.what}>{project.what}</h3>
        </div>
        {project.screenshots.length > 0 ? (
          <ProjectShots
            name={project.name}
            url={project.url}
            shots={project.screenshots}
            current={shotIndex}
            active={active}
            onSelect={onSelectShot}
            onOpen={onOpenShot}
          />
        ) : null}
      </div>

      <div className={styles.details}>
        <div className={styles.did}>
          <Label as="p">What I did</Label>
          <ul className={styles.didList}>
            {project.did.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>

        <div className={styles.outcome}>
          <Label as="p">Result</Label>
          <p className={styles.result}>{project.result}</p>
          {project.facts.length > 0 ? (
            <dl className={styles.stageFacts}>
              {project.facts.map((fact) => (
                <div key={fact.value}>
                  <dt className={styles.factValue}>{fact.value}</dt>
                  <dd className={styles.factLabel}>{fact.label}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {project.stack.length > 0 ? (
            <ul className={styles.stack} aria-label="Built with">
              {project.stack.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  )
}
