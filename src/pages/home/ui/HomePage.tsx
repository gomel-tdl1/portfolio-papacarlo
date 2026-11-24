import { useRef } from 'react'

import { SLIDE_ATTR, usePageSlides } from '@/features/page-slides'
import { ASSEMBLE_PROPS } from '@/shared/lib/motion'
import { SectionRail } from '@/widgets/section-rail'
import { SiteFooter } from '@/widgets/site-footer'
import { SiteHeader } from '@/widgets/site-header'

import { LANDING_SECTIONS } from '../config/landing-sections'
import styles from './HomePage.module.css'

/**
 * The landing as a deck of full-screen slides: the site header lives on the first, the site
 * footer on the last. Flipping dissolves one slide into 0/1 and assembles the next.
 */
export function HomePage() {
  const deckRef = useRef<HTMLDivElement>(null)
  const { active } = usePageSlides(deckRef)
  const total = LANDING_SECTIONS.length

  return (
    <div ref={deckRef} className={styles.deck}>
      {LANDING_SECTIONS.map(({ id, Component }, i) => (
        <div key={id} className={styles.slide} {...{ [SLIDE_ATTR]: id }} {...ASSEMBLE_PROPS}>
          {i === 0 ? <SiteHeader /> : null}
          <Component index={i + 1} total={total} />
          {i === total - 1 ? <SiteFooter /> : null}
        </div>
      ))}
      <SectionRail sections={LANDING_SECTIONS} activeId={LANDING_SECTIONS[active]?.id} />
    </div>
  )
}
