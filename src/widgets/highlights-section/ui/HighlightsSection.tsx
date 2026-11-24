import { useRef, useState } from 'react'

import { ALSO_BUILT, PROJECTS, PROJECTS_INTRO } from '@/entities/project'
import { ANCHORS } from '@/shared/config'
import { toBinaryIndex } from '@/shared/lib/binary'
import { firstItem } from '@/shared/lib/content'
import { useInView } from '@/shared/lib/motion'
import type { SectionPosition } from '@/shared/ui'
import { Hairline, Lightbox, Marquee, Section } from '@/shared/ui'

import { useHighlightCycle } from '../model/use-highlight-cycle'
import styles from './HighlightsSection.module.css'
import { ProjectStage } from './ProjectStage'

const FIRST_PROJECT = firstItem(PROJECTS, 'projects.yaml')

/** Design: frame L3 · Highlights. Hover or focus a project to put it on stage. */
export function HighlightsSection(position: SectionPosition) {
  const stageRef = useRef<HTMLDivElement>(null)
  const onScreen = useInView(stageRef, { once: false, threshold: 0.2 })
  const { active, show, paused, onCycleEnd, pauseHandlers } = useHighlightCycle(PROJECTS.length)
  const project = PROJECTS[active] ?? FIRST_PROJECT
  // Which screenshot is shown, remembered per project; a new project starts at its first.
  const [shot, setShot] = useState({ slug: project.slug, index: 0 })
  const shotIndex = shot.slug === project.slug ? shot.index : 0
  const [viewing, setViewing] = useState<number | null>(null)

  const autoplay = onScreen && !paused && viewing === null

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
              <button
                type="button"
                className={styles.row}
                aria-pressed={i === active}
                onClick={() => {
                  show(i)
                }}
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
              </button>
            </li>
          ))}
        </ol>

        <div
          ref={stageRef}
          className={styles.stage}
          data-paused={autoplay ? undefined : ''}
          aria-live="polite"
        >
          <div className={styles.slides}>
            {PROJECTS.map((item, i) => (
              <ProjectStage
                key={item.slug}
                project={item}
                index={toBinaryIndex(i + 1)}
                active={i === active}
                shotIndex={i === active ? shotIndex : 0}
                onSelectShot={(n) => {
                  setShot({ slug: item.slug, index: n })
                }}
                onOpenShot={setViewing}
              />
            ))}
          </div>
          {/* Hidden with reduced motion, which also switches autoplay off. */}
          <span key={`bar-${project.slug}`} className={styles.bar} onAnimationEnd={onCycleEnd} />
        </div>
      </div>

      <Lightbox
        images={project.screenshots}
        index={viewing}
        title={project.name}
        onIndexChange={(i) => {
          setViewing(i)
          setShot({ slug: project.slug, index: i })
        }}
        onClose={() => {
          setViewing(null)
        }}
      />
    </Section>
  )
}
