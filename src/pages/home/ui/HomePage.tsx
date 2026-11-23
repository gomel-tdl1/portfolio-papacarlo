import { SectionRail } from '@/widgets/section-rail'

import { LANDING_SECTIONS } from '../config/landing-sections'

/** The landing: full-screen sections that snap one after another, with a section rail. */
export function HomePage() {
  const total = LANDING_SECTIONS.length
  return (
    <div data-snap-pages="">
      {LANDING_SECTIONS.map(({ id, Component }, i) => (
        <Component key={id} index={i + 1} total={total} />
      ))}
      <SectionRail sections={LANDING_SECTIONS} />
    </div>
  )
}
