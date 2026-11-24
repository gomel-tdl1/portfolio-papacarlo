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
            <dl className={styles.facts}>
              <div className={styles.fact}>
                <Hairline />
                <Label as="dt">My part</Label>
                <dd className={styles.myPart}>{project.myPart}</dd>
              </div>
              <div className={styles.fact}>
                <Hairline />
                <Label as="dt">Result</Label>
                <dd>{project.result}</dd>
              </div>
            </dl>
          </div>
          {/* Hidden with reduced motion, which also switches autoplay off. */}
          <span key={`bar-${project.slug}`} className={styles.bar} onAnimationEnd={onCycleEnd} />
        </div>
      </div>
    </Section>
  )
}
