import { LANDING_SECTIONS } from '../config/landing-sections'

export function HomePage() {
  const total = LANDING_SECTIONS.length
  return LANDING_SECTIONS.map((SectionComponent, i) => (
    <SectionComponent key={SectionComponent.name} index={i + 1} total={total} />
  ))
}
