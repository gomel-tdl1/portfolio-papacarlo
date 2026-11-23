import { ANCHORS } from '@/shared/config'
import type { SectionPosition } from '@/shared/ui'
import { Section } from '@/shared/ui'

/** Design: Doop canvas, page "01 · Desktop — landing", frame L5 — experience timeline. */
export function ExperienceSection(position: SectionPosition) {
  return <Section id={ANCHORS.experience} {...position} label="Experience" title="Experience." />
}
