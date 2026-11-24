import { useRef } from 'react'
import { Link } from 'react-router'

import { ALSO_BUILT, PROJECTS, PROJECTS_INTRO } from '@/entities/project'
import { ANCHORS, ROUTES } from '@/shared/config'
import { toBinaryIndex } from '@/shared/lib/binary'
import { firstItem } from '@/shared/lib/content'
import { useInView } from '@/shared/lib/motion'
import type { SectionPosition } from '@/shared/ui'
import { Hairline, Label, Marquee, Section } from '@/shared/ui'

import { useHighlightCycle } from '../model/use-highlight-cycle'
import styles from './HighlightsSection.module.css'

const FIRST_PROJECT = firstItem(PROJECTS, 'projects.yaml')

/** Design: frame L3 · Highlights. Hover or focus a project to put it on stage. */
export function HighlightsSection(position: SectionPosition) {
  const stageRef = useRef<HTMLDivElement>(null)
  const onScreen = useInView(stageRef, { once: false, threshold: 0.2 })
  const { active, show, paused, onCycleEnd, pauseHandlers } = useHighlightCycle(PROJECTS.length)
  const project = PROJECTS[active] ?? FIRST_PROJECT

  const index = toBinaryIndex(active + 1)
  const autoplay = onScreen && !paused

  return (
    <Section
      id={ANCHORS.highlights}
      {...position}
      label="Highlights"
      title="Highlights."
      aside={
        <p>
          {PROJECTS_INTRO.muted} <span className={styles.strong}>{PROJECTS_INTRO.strong}</span>
        </p>
      }
      footer={
        <div className={styles.alsoBuilt}>
          <Hairline />
          <Marquee
            items={['+ also built', ...ALSO_BUILT]}
            durationS={40}
            gapPx={24}
            ariaLabel="Also built"
          />
        </div>
      }
    >
      <div className={styles.layout} {...pauseHandlers}>
        <ol className={styles.list}>
          <Hairline />
          {PROJECTS.map((item, i) => (
            <li key={item.slug}>
              <Link
                to={ROUTES.caseStudy(item.slug)}
                className={styles.row}
                aria-current={i === active ? 'true' : undefined}
                onMouseEnter={() => {
                  show(i)
                }}
                onFocus={() => {
                  show(i)
                }}
              >
                <span className={styles.rowIndex}>{toBinaryIndex(i + 1)}</span>
                <span className={styles.rowName}>{item.name}</span>
                <span className={styles.rowYears}>{item.years}</span>
                <Hairline edge="bottom" />
              </Link>
            </li>
          ))}
        </ol>

        <div
          ref={stageRef}
          className={styles.stage}
          data-paused={autoplay ? undefined : ''}
          aria-live="polite"
        >
          <div key={project.slug} className={styles.slide}>
            <div className={styles.stageMeta}>
              <Label>{project.kind}</Label>
              <Link to={ROUTES.caseStudy(project.slug)} className={styles.open}>
                <Label>Case {index} · open →</Label>
              </Link>
            </div>
            <p className={styles.bigWord} aria-hidden="true">
              {project.bigWord}
            </p>
            <h3 className={styles.what}>{project.what}</h3>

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
          {/* Hidden with reduced motion, which also switches autoplay off. */}
          <span key={`bar-${project.slug}`} className={styles.bar} onAnimationEnd={onCycleEnd} />
        </div>
      </div>
    </Section>
  )
}
